const prisma = require('../config/database');
const { createNotification } = require('../services/notification.service');

const EDITABLE_APPLICATION_STATUSES = ['PENDING', 'SHORTLISTED', 'ACCEPTED'];

const createHttpError = (status, message) => {
    const error = new Error(message);
    error.status = status;
    return error;
};

const normalizeTimelinePreferences = async (dbClient, studentId, timelineId) => {
    const applications = await dbClient.application.findMany({
        where: {
            studentId,
            status: { in: EDITABLE_APPLICATION_STATUSES },
            opportunity: { timelineId },
        },
        orderBy: [
            { preferenceOrder: 'asc' },
            { appliedAt: 'asc' },
        ],
    });

    for (const [index, application] of applications.entries()) {
        const nextPreferenceOrder = index + 1;

        if (application.preferenceOrder !== nextPreferenceOrder) {
            await dbClient.application.update({
                where: { id: application.id },
                data: { preferenceOrder: nextPreferenceOrder },
            });
        }
    }

    return applications.map((application, index) => ({
        ...application,
        preferenceOrder: index + 1,
    }));
};

/**
 * Get student profile
 */
const getProfile = async (req, res, next) => {
    try {
        const student = await prisma.student.findUnique({
            where: { userId: req.user.id },
            include: {
                user: { select: { email: true, emailVerified: true, createdAt: true } },
            },
        });

        if (!student) {
            return res.status(404).json({ error: 'Student profile not found' });
        }

        res.json({ student });
    } catch (error) {
        next(error);
    }
};

/**
 * Update student profile
 */
const updateProfile = async (req, res, next) => {
    try {
        const { phone, address, cgpa } = req.body;

        const student = await prisma.student.update({
            where: { userId: req.user.id },
            data: {
                ...(phone && { phone }),
                ...(address && { address }),
                ...(cgpa && { cgpa: parseFloat(cgpa) }),
            },
        });

        res.json({ message: 'Profile updated', student });
    } catch (error) {
        next(error);
    }
};

/**
 * Upload resume
 */
const uploadResume = async (req, res, next) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No file uploaded' });
        }

        const resumeUrl = `/uploads/resumes/${req.file.filename}`;

        const student = await prisma.student.update({
            where: { userId: req.user.id },
            data: { resumeUrl },
        });

        res.json({ message: 'Resume uploaded successfully', resumeUrl: student.resumeUrl });
    } catch (error) {
        next(error);
    }
};

/**
 * Get available opportunities
 */
const getOpportunities = async (req, res, next) => {
    try {
        const { type, minStipend, search } = req.query;

        const student = await prisma.student.findUnique({
            where: { userId: req.user.id },
        });
        const now = new Date();

        const where = {
            isActive: true,
            minCgpa: { lte: student.cgpa },
            station: { isApproved: true },
        };

        if (type) where.type = type;
        if (minStipend) where.stipend = { gte: parseInt(minStipend) };
        if (search) {
            where.OR = [
                { title: { contains: search } },
                { description: { contains: search } },
                { station: { name: { contains: search } } },
            ];
        }

        const [opportunities, existingApplications] = await Promise.all([
            prisma.opportunity.findMany({
                where,
                include: {
                    station: { select: { id: true, name: true, type: true, location: true, industry: true } },
                    timeline: { select: { id: true, name: true, type: true, startDate: true, endDate: true } },
                    _count: { select: { applications: true } },
                },
                orderBy: { applicationDeadline: 'asc' },
            }),
            prisma.application.findMany({
                where: { studentId: student.id },
                select: {
                    opportunityId: true,
                    status: true,
                    preferenceOrder: true,
                },
            }),
        ]);

        const applicationsByOpportunityId = new Map(
            existingApplications.map((application) => [application.opportunityId, application])
        );

        const enrichedOpportunities = opportunities
            .map((opportunity) => {
                const isExpired = new Date(opportunity.applicationDeadline) < now;
                const existingApplication = applicationsByOpportunityId.get(opportunity.id);

                return {
                    ...opportunity,
                    isExpired,
                    canApply: student.eligibilityStatus && !isExpired && !existingApplication,
                    hasApplied: !!existingApplication,
                    applicationStatus: existingApplication?.status || null,
                    applicationPreferenceOrder: existingApplication?.preferenceOrder || null,
                };
            })
            .sort((left, right) => {
                if (left.isExpired !== right.isExpired) {
                    return left.isExpired ? 1 : -1;
                }

                return new Date(left.applicationDeadline) - new Date(right.applicationDeadline);
            });

        res.json({ opportunities: enrichedOpportunities });
    } catch (error) {
        next(error);
    }
};

/**
 * Get opportunity details
 */
const getOpportunityDetails = async (req, res, next) => {
    try {
        const opportunity = await prisma.opportunity.findUnique({
            where: { id: req.params.id },
            include: {
                station: true,
                timeline: true,
                _count: { select: { applications: true, allocations: true } },
            },
        });

        if (!opportunity) {
            return res.status(404).json({ error: 'Opportunity not found' });
        }

        // Check if student has already applied
        const student = await prisma.student.findUnique({ where: { userId: req.user.id } });
        const existingApplication = await prisma.application.findUnique({
            where: { studentId_opportunityId: { studentId: student.id, opportunityId: opportunity.id } },
        });

        res.json({
            opportunity: {
                ...opportunity,
                isExpired: new Date(opportunity.applicationDeadline) < new Date(),
            },
            hasApplied: !!existingApplication,
            application: existingApplication
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Get student applications
 */
const getApplications = async (req, res, next) => {
    try {
        const student = await prisma.student.findUnique({ where: { userId: req.user.id } });

        const applications = await prisma.application.findMany({
            where: { studentId: student.id },
            include: {
                opportunity: {
                    include: {
                        station: { select: { name: true, location: true } },
                        timeline: { select: { id: true, name: true, type: true } },
                    },
                },
            },
            orderBy: { appliedAt: 'desc' },
        });

        const enrichedApplications = applications.map((application) => ({
            ...application,
            canReorder: EDITABLE_APPLICATION_STATUSES.includes(application.status),
        }));

        res.json({ applications: enrichedApplications });
    } catch (error) {
        next(error);
    }
};

/**
 * Create application
 */
const createApplication = async (req, res, next) => {
    try {
        const { opportunityId, preferenceOrder } = req.body;

        const student = await prisma.student.findUnique({ where: { userId: req.user.id } });

        if (!student.eligibilityStatus) {
            return res.status(403).json({ error: 'You are not eligible to apply' });
        }

        // Check opportunity exists and is open
        const opportunity = await prisma.opportunity.findUnique({
            where: { id: opportunityId },
            include: { station: true },
        });

        if (!opportunity || !opportunity.isActive) {
            return res.status(404).json({ error: 'Opportunity not found or closed' });
        }

        if (new Date() > opportunity.applicationDeadline) {
            return res.status(400).json({ error: 'Application deadline has passed' });
        }

        if (student.cgpa < opportunity.minCgpa) {
            return res.status(400).json({
                error: `Minimum CGPA requirement is ${opportunity.minCgpa}. Your CGPA is ${student.cgpa}`
            });
        }

        const application = await prisma.$transaction(async (tx) => {
            const existingApplication = await tx.application.findUnique({
                where: {
                    studentId_opportunityId: {
                        studentId: student.id,
                        opportunityId,
                    },
                },
            });

            if (existingApplication) {
                throw createHttpError(400, 'You have already applied to this opportunity');
            }

            const orderedApplications = await normalizeTimelinePreferences(
                tx,
                student.id,
                opportunity.timelineId
            );

            if (orderedApplications.length >= 5) {
                throw createHttpError(400, 'You already have 5 active applications for this timeline');
            }

            const hasExplicitPreference = Number.isInteger(preferenceOrder);
            const nextPreferenceOrder = hasExplicitPreference
                ? preferenceOrder
                : orderedApplications.length + 1;

            if (
                nextPreferenceOrder < 1 ||
                nextPreferenceOrder > orderedApplications.length + 1 ||
                nextPreferenceOrder > 5
            ) {
                throw createHttpError(400, 'Preference order is out of range for this timeline');
            }

            if (hasExplicitPreference) {
                for (let index = orderedApplications.length - 1; index >= nextPreferenceOrder - 1; index -= 1) {
                    await tx.application.update({
                        where: { id: orderedApplications[index].id },
                        data: { preferenceOrder: index + 2 },
                    });
                }
            }

            return tx.application.create({
                data: {
                    studentId: student.id,
                    opportunityId,
                    preferenceOrder: nextPreferenceOrder,
                    status: 'PENDING',
                },
                include: {
                    opportunity: {
                        include: {
                            station: true,
                            timeline: { select: { id: true, name: true, type: true } },
                        },
                    },
                },
            });
        });

        await createNotification(
            req.user.id,
            'Application Submitted',
            `Your application for ${opportunity.title} at ${opportunity.station.name} has been submitted as preference ${application.preferenceOrder}.`,
            'SUCCESS'
        );

        res.status(201).json({ message: 'Application submitted', application });
    } catch (error) {
        next(error);
    }
};

/**
 * Reorder applications within a timeline
 */
const reorderApplications = async (req, res, next) => {
    try {
        const { applicationIds } = req.body;
        const student = await prisma.student.findUnique({ where: { userId: req.user.id } });

        const applications = await prisma.application.findMany({
            where: {
                id: { in: applicationIds },
                studentId: student.id,
                status: { in: EDITABLE_APPLICATION_STATUSES },
            },
            include: {
                opportunity: {
                    select: {
                        timelineId: true,
                    },
                },
            },
        });

        if (applications.length !== applicationIds.length) {
            return res.status(400).json({ error: 'Some applications cannot be reordered' });
        }

        const timelineIds = [...new Set(applications.map((application) => application.opportunity.timelineId))];
        if (timelineIds.length !== 1) {
            return res.status(400).json({ error: 'Applications must belong to the same timeline' });
        }

        const timelineId = timelineIds[0];
        const timelineApplications = await prisma.application.findMany({
            where: {
                studentId: student.id,
                status: { in: EDITABLE_APPLICATION_STATUSES },
                opportunity: { timelineId },
            },
            select: { id: true },
        });

        if (timelineApplications.length !== applicationIds.length) {
            return res.status(400).json({ error: 'Reorder request must include every active application in that timeline' });
        }

        const expectedIds = new Set(timelineApplications.map((application) => application.id));
        if (applicationIds.some((id) => !expectedIds.has(id))) {
            return res.status(400).json({ error: 'Reorder request contains unexpected applications' });
        }

        await prisma.$transaction(
            applicationIds.map((applicationId, index) => (
                prisma.application.update({
                    where: { id: applicationId },
                    data: { preferenceOrder: index + 1 },
                })
            ))
        );

        res.json({ message: 'Application order updated' });
    } catch (error) {
        next(error);
    }
};

/**
 * Withdraw application
 */
const withdrawApplication = async (req, res, next) => {
    try {
        const student = await prisma.student.findUnique({ where: { userId: req.user.id } });

        const application = await prisma.application.findFirst({
            where: { id: req.params.id, studentId: student.id },
            include: { opportunity: true },
        });

        if (!application) {
            return res.status(404).json({ error: 'Application not found' });
        }

        if (application.status === 'ALLOCATED') {
            return res.status(400).json({ error: 'Cannot withdraw an allocated application' });
        }

        await prisma.$transaction(async (tx) => {
            await tx.application.update({
                where: { id: application.id },
                data: { status: 'WITHDRAWN' },
            });

            await normalizeTimelinePreferences(tx, student.id, application.opportunity.timelineId);
        });

        res.json({ message: 'Application withdrawn' });
    } catch (error) {
        next(error);
    }
};

/**
 * Get student allocations
 */
const getAllocations = async (req, res, next) => {
    try {
        const student = await prisma.student.findUnique({ where: { userId: req.user.id } });

        const allocations = await prisma.allocation.findMany({
            where: { studentId: student.id },
            include: {
                opportunity: true,
                station: { select: { name: true, location: true, contactEmail: true } },
                grade: true,
            },
            orderBy: { allocatedAt: 'desc' },
        });

        res.json({ allocations });
    } catch (error) {
        next(error);
    }
};

/**
 * Get allocation details
 */
const getAllocationDetails = async (req, res, next) => {
    try {
        const student = await prisma.student.findUnique({ where: { userId: req.user.id } });

        const allocation = await prisma.allocation.findFirst({
            where: { id: req.params.id, studentId: student.id },
            include: {
                opportunity: true,
                station: true,
                progressReports: { orderBy: { weekNumber: 'asc' } },
                evaluations: { include: { faculty: true } },
                grade: true,
                stationFeedback: true,
            },
        });

        if (!allocation) {
            return res.status(404).json({ error: 'Allocation not found' });
        }

        res.json({ allocation });
    } catch (error) {
        next(error);
    }
};

/**
 * Get progress reports
 */
const getProgressReports = async (req, res, next) => {
    try {
        const student = await prisma.student.findUnique({ where: { userId: req.user.id } });

        const allocation = await prisma.allocation.findFirst({
            where: { id: req.params.allocationId, studentId: student.id },
        });

        if (!allocation) {
            return res.status(404).json({ error: 'Allocation not found' });
        }

        const reports = await prisma.progressReport.findMany({
            where: { allocationId: allocation.id },
            orderBy: { weekNumber: 'asc' },
        });

        res.json({ reports });
    } catch (error) {
        next(error);
    }
};

/**
 * Submit progress report
 */
const submitProgressReport = async (req, res, next) => {
    try {
        const { weekNumber, reportContent } = req.body;
        const student = await prisma.student.findUnique({ where: { userId: req.user.id } });

        const allocation = await prisma.allocation.findFirst({
            where: { id: req.params.allocationId, studentId: student.id, status: 'ACTIVE' },
        });

        if (!allocation) {
            return res.status(404).json({ error: 'Active allocation not found' });
        }

        // Check if report for this week already exists
        const existingReport = await prisma.progressReport.findUnique({
            where: { allocationId_weekNumber: { allocationId: allocation.id, weekNumber } },
        });

        let report;
        if (existingReport) {
            report = await prisma.progressReport.update({
                where: { id: existingReport.id },
                data: { reportContent, fileUrl: req.file ? `/uploads/reports/${req.file.filename}` : existingReport.fileUrl },
            });
        } else {
            report = await prisma.progressReport.create({
                data: {
                    allocationId: allocation.id,
                    weekNumber,
                    reportContent,
                    fileUrl: req.file ? `/uploads/reports/${req.file.filename}` : null,
                },
            });
        }

        res.json({ message: 'Report submitted', report });
    } catch (error) {
        next(error);
    }
};

/**
 * Get grades
 */
const getGrades = async (req, res, next) => {
    try {
        const student = await prisma.student.findUnique({ where: { userId: req.user.id } });

        const grades = await prisma.grade.findMany({
            where: {
                allocation: { studentId: student.id },
                isPublished: true,
            },
            include: {
                allocation: {
                    include: {
                        opportunity: true,
                        station: { select: { name: true } },
                    },
                },
            },
        });

        res.json({ grades });
    } catch (error) {
        next(error);
    }
};

/**
 * Get dashboard stats
 */
const getDashboard = async (req, res, next) => {
    try {
        const student = await prisma.student.findUnique({ where: { userId: req.user.id } });

        const [applications, allocations, grades, activeOpportunities] = await Promise.all([
            prisma.application.count({ where: { studentId: student.id } }),
            prisma.allocation.findMany({
                where: { studentId: student.id },
                include: { station: { select: { name: true } }, opportunity: { select: { title: true, type: true } } },
            }),
            prisma.grade.findMany({
                where: { allocation: { studentId: student.id }, isPublished: true },
                include: { allocation: { select: { type: true } } },
            }),
            prisma.opportunity.count({
                where: {
                    isActive: true,
                    applicationDeadline: { gte: new Date() },
                    minCgpa: { lte: student.cgpa },
                },
            }),
        ]);

        const totalCredits = grades.reduce((sum, g) => sum + g.creditsEarned, 0);

        res.json({
            stats: {
                applicationCount: applications,
                allocationCount: allocations.length,
                activeAllocations: allocations.filter(a => a.status === 'ACTIVE'),
                completedAllocations: allocations.filter(a => a.status === 'COMPLETED'),
                totalCreditsEarned: totalCredits,
                availableOpportunities: activeOpportunities,
            },
            allocations,
            grades,
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getProfile,
    updateProfile,
    uploadResume,
    getOpportunities,
    getOpportunityDetails,
    getApplications,
    createApplication,
    reorderApplications,
    withdrawApplication,
    getAllocations,
    getAllocationDetails,
    getProgressReports,
    submitProgressReport,
    getGrades,
    getDashboard,
};
