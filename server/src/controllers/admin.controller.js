const prisma = require('../config/database');
const { createNotification, createBulkNotifications } = require('../services/notification.service');
const { runAllocationAlgorithm } = require('../services/allocation.service');

/**
 * Get admin dashboard
 */
const getDashboard = async (req, res, next) => {
    try {
        const [
            totalStudents,
            totalFaculty,
            totalStations,
            activeAllocations,
            pendingStations,
            activeTimelines,
        ] = await Promise.all([
            prisma.student.count(),
            prisma.faculty.count(),
            prisma.station.count({ where: { isApproved: true } }),
            prisma.allocation.count({ where: { status: 'ACTIVE' } }),
            prisma.station.count({ where: { isApproved: false } }),
            prisma.academicTimeline.count({ where: { isActive: true } }),
        ]);

        const recentActivities = await prisma.auditLog.findMany({
            take: 10,
            orderBy: { timestamp: 'desc' },
            include: { user: { select: { email: true, role: true } } },
        });

        res.json({
            stats: {
                totalStudents,
                totalFaculty,
                totalStations,
                activeAllocations,
                pendingStations,
                activeTimelines,
            },
            recentActivities,
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Get analytics
 */
const getAnalytics = async (req, res, next) => {
    try {
        const { startDate, endDate } = req.query;

        // Allocations by type
        const allocationsByType = await prisma.allocation.groupBy({
            by: ['type'],
            _count: true,
        });

        // Allocations by status
        const allocationsByStatus = await prisma.allocation.groupBy({
            by: ['status'],
            _count: true,
        });

        // Grade distribution
        const gradeDistribution = await prisma.grade.groupBy({
            by: ['letterGrade'],
            _count: true,
            where: { isPublished: true },
        });

        // Applications per timeline
        const applicationsPerTimeline = await prisma.academicTimeline.findMany({
            select: {
                name: true,
                type: true,
                opportunities: {
                    select: { _count: { select: { applications: true } } },
                },
            },
        });

        // Students per department
        const studentsPerDepartment = await prisma.student.groupBy({
            by: ['department'],
            _count: true,
        });

        res.json({
            allocationsByType,
            allocationsByStatus,
            gradeDistribution,
            applicationsPerTimeline,
            studentsPerDepartment,
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Generate reports
 */
const generateReports = async (req, res, next) => {
    try {
        const { type, timelineId } = req.query;

        let report;
        switch (type) {
            case 'allocations':
                report = await prisma.allocation.findMany({
                    where: timelineId ? { opportunity: { timelineId } } : {},
                    include: {
                        student: { select: { name: true, rollNumber: true, department: true } },
                        station: { select: { name: true, location: true } },
                        opportunity: { select: { title: true, type: true } },
                        grade: true,
                    },
                });
                break;
            case 'grades':
                report = await prisma.grade.findMany({
                    where: { isPublished: true },
                    include: {
                        allocation: {
                            include: {
                                student: { select: { name: true, rollNumber: true, department: true } },
                                station: { select: { name: true } },
                            },
                        },
                    },
                });
                break;
            case 'stations':
                report = await prisma.station.findMany({
                    include: {
                        _count: { select: { opportunities: true, allocations: true } },
                        facultyAssignments: { include: { faculty: { select: { name: true } } } },
                    },
                });
                break;
            default:
                return res.status(400).json({ error: 'Invalid report type' });
        }

        res.json({ report });
    } catch (error) {
        next(error);
    }
};

// Timeline Management
const getTimelines = async (req, res, next) => {
    try {
        const timelines = await prisma.academicTimeline.findMany({
            include: { _count: { select: { opportunities: true } } },
            orderBy: { createdAt: 'desc' },
        });
        res.json({ timelines });
    } catch (error) {
        next(error);
    }
};

const createTimeline = async (req, res, next) => {
    try {
        const timeline = await prisma.academicTimeline.create({
            data: {
                ...req.body,
                applicationStart: new Date(req.body.applicationStart),
                applicationEnd: new Date(req.body.applicationEnd),
                allocationDate: new Date(req.body.allocationDate),
                startDate: new Date(req.body.startDate),
                endDate: new Date(req.body.endDate),
            },
        });
        res.status(201).json({ message: 'Timeline created', timeline });
    } catch (error) {
        next(error);
    }
};

const updateTimeline = async (req, res, next) => {
    try {
        const timeline = await prisma.academicTimeline.update({
            where: { id: req.params.id },
            data: req.body,
        });
        res.json({ message: 'Timeline updated', timeline });
    } catch (error) {
        next(error);
    }
};

const deleteTimeline = async (req, res, next) => {
    try {
        await prisma.academicTimeline.delete({ where: { id: req.params.id } });
        res.json({ message: 'Timeline deleted' });
    } catch (error) {
        next(error);
    }
};

// Stations Management
const getStations = async (req, res, next) => {
    try {
        const stations = await prisma.station.findMany({
            include: {
                approvedBy: { select: { email: true } },
                _count: { select: { opportunities: true, allocations: true, mentors: true } },
            },
            orderBy: { createdAt: 'desc' },
        });
        res.json({ stations });
    } catch (error) {
        next(error);
    }
};

const getPendingStations = async (req, res, next) => {
    try {
        const stations = await prisma.station.findMany({
            where: { isApproved: false },
            include: { mentors: true },
            orderBy: { createdAt: 'desc' },
        });
        res.json({ stations });
    } catch (error) {
        next(error);
    }
};

const approveStation = async (req, res, next) => {
    try {
        const station = await prisma.station.update({
            where: { id: req.params.id },
            data: { isApproved: true, approvedById: req.user.id },
            include: { mentors: { include: { user: true } } },
        });

        // Notify mentors
        for (const mentor of station.mentors) {
            await createNotification(
                mentor.user.id,
                'Station Approved!',
                `${station.name} has been approved. You can now post opportunities.`,
                'SUCCESS'
            );
        }

        res.json({ message: 'Station approved', station });
    } catch (error) {
        next(error);
    }
};

const rejectStation = async (req, res, next) => {
    try {
        const { reason } = req.body;
        const station = await prisma.station.findUnique({
            where: { id: req.params.id },
            include: { mentors: { include: { user: true } } },
        });

        // Notify mentors
        for (const mentor of station.mentors) {
            await createNotification(
                mentor.user.id,
                'Station Registration Rejected',
                `${station.name} registration was rejected. Reason: ${reason || 'Not specified'}`,
                'WARNING'
            );
        }

        await prisma.station.delete({ where: { id: req.params.id } });
        res.json({ message: 'Station rejected and removed' });
    } catch (error) {
        next(error);
    }
};

// Faculty Management
const getFaculty = async (req, res, next) => {
    try {
        const faculty = await prisma.faculty.findMany({
            include: {
                user: { select: { email: true, isActive: true } },
                stationAssignments: { include: { station: { select: { name: true } } } },
            },
        });
        res.json({ faculty });
    } catch (error) {
        next(error);
    }
};

const getFacultyAssignments = async (req, res, next) => {
    try {
        const assignments = await prisma.facultyStationAssignment.findMany({
            include: {
                faculty: { select: { name: true, department: true } },
                station: { select: { name: true, location: true } },
            },
        });
        res.json({ assignments });
    } catch (error) {
        next(error);
    }
};

const assignFacultyToStation = async (req, res, next) => {
    try {
        const { facultyId, stationId } = req.body;

        const assignment = await prisma.facultyStationAssignment.create({
            data: { facultyId, stationId },
            include: {
                faculty: { include: { user: true } },
                station: true,
            },
        });

        await createNotification(
            assignment.faculty.user.id,
            'Station Assignment',
            `You have been assigned to evaluate students at ${assignment.station.name}.`,
            'INFO'
        );

        res.status(201).json({ message: 'Faculty assigned', assignment });
    } catch (error) {
        next(error);
    }
};

const removeFacultyAssignment = async (req, res, next) => {
    try {
        await prisma.facultyStationAssignment.delete({ where: { id: req.params.id } });
        res.json({ message: 'Assignment removed' });
    } catch (error) {
        next(error);
    }
};

// Allocation Management
const getAllocations = async (req, res, next) => {
    try {
        const { status, type, timelineId } = req.query;
        const where = {};
        if (status) where.status = status;
        if (type) where.type = type;
        if (timelineId) where.opportunity = { timelineId };

        const allocations = await prisma.allocation.findMany({
            where,
            include: {
                student: { select: { name: true, rollNumber: true, department: true } },
                station: { select: { name: true, location: true } },
                opportunity: { select: { title: true, type: true } },
                grade: true,
            },
            orderBy: { allocatedAt: 'desc' },
        });
        res.json({ allocations });
    } catch (error) {
        next(error);
    }
};

const runAllocation = async (req, res, next) => {
    try {
        const { timelineId } = req.body;
        const results = await runAllocationAlgorithm(timelineId);
        res.json({ message: 'Allocation completed', results });
    } catch (error) {
        next(error);
    }
};

const createManualAllocation = async (req, res, next) => {
    try {
        const { studentId, opportunityId } = req.body;

        const opportunity = await prisma.opportunity.findUnique({
            where: { id: opportunityId },
            include: { station: true },
        });

        const allocation = await prisma.allocation.create({
            data: {
                studentId,
                opportunityId,
                stationId: opportunity.stationId,
                type: opportunity.type,
                status: 'ACTIVE',
            },
        });

        // Update application status
        await prisma.application.updateMany({
            where: { studentId, opportunityId },
            data: { status: 'ALLOCATED' },
        });

        res.status(201).json({ message: 'Manual allocation created', allocation });
    } catch (error) {
        next(error);
    }
};

const updateAllocation = async (req, res, next) => {
    try {
        const allocation = await prisma.allocation.update({
            where: { id: req.params.id },
            data: req.body,
        });
        res.json({ message: 'Allocation updated', allocation });
    } catch (error) {
        next(error);
    }
};

// Grading Schemes
const getGradingSchemes = async (req, res, next) => {
    try {
        const schemes = await prisma.gradingScheme.findMany({ orderBy: { minScore: 'desc' } });
        res.json({ schemes });
    } catch (error) {
        next(error);
    }
};

const createGradingScheme = async (req, res, next) => {
    try {
        const scheme = await prisma.gradingScheme.create({ data: req.body });
        res.status(201).json({ scheme });
    } catch (error) {
        next(error);
    }
};

const updateGradingScheme = async (req, res, next) => {
    try {
        const scheme = await prisma.gradingScheme.update({
            where: { id: req.params.id },
            data: req.body,
        });
        res.json({ scheme });
    } catch (error) {
        next(error);
    }
};

// Credit Rules
const getCreditRules = async (req, res, next) => {
    try {
        const rules = await prisma.creditRule.findMany();
        res.json({ rules });
    } catch (error) {
        next(error);
    }
};

const createCreditRule = async (req, res, next) => {
    try {
        const rule = await prisma.creditRule.create({ data: req.body });
        res.status(201).json({ rule });
    } catch (error) {
        next(error);
    }
};

const updateCreditRule = async (req, res, next) => {
    try {
        const rule = await prisma.creditRule.update({
            where: { id: req.params.id },
            data: req.body,
        });
        res.json({ rule });
    } catch (error) {
        next(error);
    }
};

// Grades
const getPendingGrades = async (req, res, next) => {
    try {
        const grades = await prisma.grade.findMany({
            where: { isPublished: false },
            include: {
                allocation: {
                    include: {
                        student: { select: { name: true, rollNumber: true } },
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

const publishGrades = async (req, res, next) => {
    try {
        const { gradeIds } = req.body;

        await prisma.grade.updateMany({
            where: { id: { in: gradeIds } },
            data: { isPublished: true },
        });

        // Get student user IDs for notifications
        const grades = await prisma.grade.findMany({
            where: { id: { in: gradeIds } },
            include: { allocation: { include: { student: { include: { user: true } } } } },
        });

        const userIds = grades.map(g => g.allocation.student.user.id);
        await createBulkNotifications(
            userIds,
            'Grades Published',
            'Your PS grades have been published. Check your dashboard.',
            'SUCCESS'
        );

        res.json({ message: `${gradeIds.length} grades published` });
    } catch (error) {
        next(error);
    }
};

// Users
const getUsers = async (req, res, next) => {
    try {
        const { role, isActive } = req.query;
        const where = {};
        if (role) where.role = role;
        if (isActive !== undefined) where.isActive = isActive === 'true';

        const users = await prisma.user.findMany({
            where,
            select: {
                id: true,
                email: true,
                role: true,
                isActive: true,
                emailVerified: true,
                createdAt: true,
            },
            orderBy: { createdAt: 'desc' },
        });
        res.json({ users });
    } catch (error) {
        next(error);
    }
};

const updateUserStatus = async (req, res, next) => {
    try {
        const user = await prisma.user.update({
            where: { id: req.params.id },
            data: { isActive: req.body.isActive },
        });
        res.json({ message: `User ${req.body.isActive ? 'activated' : 'deactivated'}`, user });
    } catch (error) {
        next(error);
    }
};

// Audit Logs
const getAuditLogs = async (req, res, next) => {
    try {
        const { limit = 100, offset = 0, userId, entityType } = req.query;
        const where = {};
        if (userId) where.userId = userId;
        if (entityType) where.entityType = entityType;

        const logs = await prisma.auditLog.findMany({
            where,
            include: { user: { select: { email: true, role: true } } },
            orderBy: { timestamp: 'desc' },
            take: parseInt(limit),
            skip: parseInt(offset),
        });
        res.json({ logs });
    } catch (error) {
        next(error);
    }
};

// Compliance
const getComplianceReport = async (req, res, next) => {
    try {
        // Students without allocations
        const unallocatedStudents = await prisma.student.count({
            where: { allocations: { none: {} } },
        });

        // Allocations without grades
        const ungradedAllocations = await prisma.allocation.count({
            where: { status: 'COMPLETED', grade: null },
        });

        // Missing evaluations
        const missingEvaluations = await prisma.allocation.count({
            where: {
                status: 'ACTIVE',
                evaluations: { none: {} },
            },
        });

        // Stations without faculty
        const stationsWithoutFaculty = await prisma.station.count({
            where: { isApproved: true, facultyAssignments: { none: {} } },
        });

        res.json({
            compliance: {
                unallocatedStudents,
                ungradedAllocations,
                missingEvaluations,
                stationsWithoutFaculty,
            },
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getDashboard,
    getAnalytics,
    generateReports,
    getTimelines,
    createTimeline,
    updateTimeline,
    deleteTimeline,
    getStations,
    getPendingStations,
    approveStation,
    rejectStation,
    getFaculty,
    getFacultyAssignments,
    assignFacultyToStation,
    removeFacultyAssignment,
    getAllocations,
    runAllocation,
    createManualAllocation,
    updateAllocation,
    getGradingSchemes,
    createGradingScheme,
    updateGradingScheme,
    getCreditRules,
    createCreditRule,
    updateCreditRule,
    getPendingGrades,
    publishGrades,
    getUsers,
    updateUserStatus,
    getAuditLogs,
    getComplianceReport,
};
