const prisma = require('../config/database');
const { createNotification } = require('../services/notification.service');

/**
 * Get faculty profile
 */
const getProfile = async (req, res, next) => {
    try {
        const faculty = await prisma.faculty.findUnique({
            where: { userId: req.user.id },
            include: {
                user: { select: { email: true, emailVerified: true } },
                stationAssignments: { include: { station: true } },
            },
        });

        if (!faculty) {
            return res.status(404).json({ error: 'Faculty profile not found' });
        }

        res.json({ faculty });
    } catch (error) {
        next(error);
    }
};

/**
 * Update faculty profile
 */
const updateProfile = async (req, res, next) => {
    try {
        const { designation, specialization } = req.body;

        const faculty = await prisma.faculty.update({
            where: { userId: req.user.id },
            data: { designation, specialization },
        });

        res.json({ message: 'Profile updated', faculty });
    } catch (error) {
        next(error);
    }
};

/**
 * Get assigned stations
 */
const getAssignedStations = async (req, res, next) => {
    try {
        const faculty = await prisma.faculty.findUnique({ where: { userId: req.user.id } });

        const assignments = await prisma.facultyStationAssignment.findMany({
            where: { facultyId: faculty.id },
            include: {
                station: {
                    include: {
                        _count: { select: { allocations: { where: { status: 'ACTIVE' } } } },
                    },
                },
            },
        });

        res.json({ stations: assignments.map(a => ({ ...a.station, activeStudents: a.station._count.allocations })) });
    } catch (error) {
        next(error);
    }
};

/**
 * Get students at a specific station
 */
const getStationStudents = async (req, res, next) => {
    try {
        const faculty = await prisma.faculty.findUnique({ where: { userId: req.user.id } });

        // Verify faculty is assigned to this station
        const assignment = await prisma.facultyStationAssignment.findUnique({
            where: { facultyId_stationId: { facultyId: faculty.id, stationId: req.params.stationId } },
        });

        if (!assignment) {
            return res.status(403).json({ error: 'You are not assigned to this station' });
        }

        const allocations = await prisma.allocation.findMany({
            where: { stationId: req.params.stationId },
            include: {
                student: true,
                opportunity: { select: { title: true, type: true } },
                progressReports: { orderBy: { weekNumber: 'desc' }, take: 1 },
                evaluations: true,
                grade: true,
            },
        });

        res.json({ students: allocations });
    } catch (error) {
        next(error);
    }
};

/**
 * Get all allocated students for this faculty
 */
const getAllocatedStudents = async (req, res, next) => {
    try {
        const faculty = await prisma.faculty.findUnique({ where: { userId: req.user.id } });

        const stationIds = await prisma.facultyStationAssignment.findMany({
            where: { facultyId: faculty.id },
            select: { stationId: true },
        });

        const allocations = await prisma.allocation.findMany({
            where: { stationId: { in: stationIds.map(s => s.stationId) } },
            include: {
                student: true,
                station: { select: { name: true } },
                opportunity: { select: { title: true, type: true } },
            },
            orderBy: { allocatedAt: 'desc' },
        });

        res.json({ students: allocations });
    } catch (error) {
        next(error);
    }
};

/**
 * Get student details
 */
const getStudentDetails = async (req, res, next) => {
    try {
        const allocation = await prisma.allocation.findUnique({
            where: { id: req.params.allocationId },
            include: {
                student: true,
                station: true,
                opportunity: true,
                progressReports: { orderBy: { weekNumber: 'asc' } },
                evaluations: { include: { faculty: { select: { name: true } } } },
                stationFeedback: true,
                grade: true,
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
 * Get student reports
 */
const getStudentReports = async (req, res, next) => {
    try {
        const reports = await prisma.progressReport.findMany({
            where: { allocationId: req.params.allocationId },
            orderBy: { weekNumber: 'asc' },
        });

        res.json({ reports });
    } catch (error) {
        next(error);
    }
};

/**
 * Get evaluations
 */
const getEvaluations = async (req, res, next) => {
    try {
        const faculty = await prisma.faculty.findUnique({ where: { userId: req.user.id } });

        const evaluations = await prisma.evaluation.findMany({
            where: { facultyId: faculty.id },
            include: {
                allocation: {
                    include: {
                        student: { select: { name: true, rollNumber: true } },
                        station: { select: { name: true } },
                    },
                },
            },
            orderBy: { evaluatedAt: 'desc' },
        });

        res.json({ evaluations });
    } catch (error) {
        next(error);
    }
};

/**
 * Submit evaluation
 */
const submitEvaluation = async (req, res, next) => {
    try {
        const { allocationId, evaluationType, technicalScore, communicationScore, professionalismScore, comments } = req.body;

        const faculty = await prisma.faculty.findUnique({ where: { userId: req.user.id } });

        // Calculate overall score
        const overallScore = (technicalScore * 0.4 + communicationScore * 0.3 + professionalismScore * 0.3);

        const evaluation = await prisma.evaluation.upsert({
            where: { allocationId_evaluationType: { allocationId, evaluationType } },
            update: {
                technicalScore,
                communicationScore,
                professionalismScore,
                overallScore,
                comments,
            },
            create: {
                allocationId,
                facultyId: faculty.id,
                evaluationType,
                technicalScore,
                communicationScore,
                professionalismScore,
                overallScore,
                comments,
            },
            include: {
                allocation: { include: { student: { include: { user: true } } } },
            },
        });

        // Notify student
        await createNotification(
            evaluation.allocation.student.user.id,
            `${evaluationType.replace('_', '-')} Evaluation Submitted`,
            `Your ${evaluationType.toLowerCase().replace('_', '-')} evaluation has been submitted by faculty.`,
            'INFO'
        );

        res.json({ message: 'Evaluation submitted', evaluation });
    } catch (error) {
        next(error);
    }
};

/**
 * Update evaluation
 */
const updateEvaluation = async (req, res, next) => {
    try {
        const faculty = await prisma.faculty.findUnique({ where: { userId: req.user.id } });

        const evaluation = await prisma.evaluation.findFirst({
            where: { id: req.params.id, facultyId: faculty.id },
        });

        if (!evaluation) {
            return res.status(404).json({ error: 'Evaluation not found or not yours' });
        }

        const { technicalScore, communicationScore, professionalismScore, comments } = req.body;
        const overallScore = (technicalScore * 0.4 + communicationScore * 0.3 + professionalismScore * 0.3);

        const updated = await prisma.evaluation.update({
            where: { id: evaluation.id },
            data: { technicalScore, communicationScore, professionalismScore, overallScore, comments },
        });

        res.json({ message: 'Evaluation updated', evaluation: updated });
    } catch (error) {
        next(error);
    }
};

/**
 * Submit grade
 */
const submitGrade = async (req, res, next) => {
    try {
        const { allocationId, letterGrade, gradePoints, creditsEarned } = req.body;

        const grade = await prisma.grade.upsert({
            where: { allocationId },
            update: { letterGrade, gradePoints, creditsEarned, gradedById: req.user.id },
            create: {
                allocationId,
                letterGrade,
                gradePoints,
                creditsEarned,
                gradedById: req.user.id,
                isPublished: false,
            },
        });

        res.json({ message: 'Grade submitted (pending admin approval)', grade });
    } catch (error) {
        next(error);
    }
};

/**
 * Get dashboard
 */
const getDashboard = async (req, res, next) => {
    try {
        const faculty = await prisma.faculty.findUnique({ where: { userId: req.user.id } });

        const stationIds = await prisma.facultyStationAssignment.findMany({
            where: { facultyId: faculty.id },
            select: { stationId: true },
        });

        const ids = stationIds.map(s => s.stationId);

        const [stationCount, activeStudents, pendingEvaluations, recentReports] = await Promise.all([
            prisma.facultyStationAssignment.count({ where: { facultyId: faculty.id } }),
            prisma.allocation.count({ where: { stationId: { in: ids }, status: 'ACTIVE' } }),
            prisma.allocation.count({
                where: {
                    stationId: { in: ids },
                    status: 'ACTIVE',
                    evaluations: { none: { evaluationType: 'FINAL' } },
                },
            }),
            prisma.progressReport.findMany({
                where: { allocation: { stationId: { in: ids } } },
                include: { allocation: { include: { student: { select: { name: true } } } } },
                orderBy: { submittedAt: 'desc' },
                take: 5,
            }),
        ]);

        res.json({
            stats: { stationCount, activeStudents, pendingEvaluations },
            recentReports,
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getProfile,
    updateProfile,
    getAssignedStations,
    getStationStudents,
    getAllocatedStudents,
    getStudentDetails,
    getStudentReports,
    getEvaluations,
    submitEvaluation,
    updateEvaluation,
    submitGrade,
    getDashboard,
};
