const prisma = require('../config/database');
const { createNotification, createBulkNotifications } = require('./notification.service');

/**
 * Run the allocation algorithm for a given timeline
 * Uses preference-weighted stable matching based on CGPA ranking
 */
const runAllocationAlgorithm = async (timelineId) => {
    const results = {
        allocated: [],
        unallocated: [],
        errors: [],
    };

    try {
        // Get timeline
        const timeline = await prisma.academicTimeline.findUnique({
            where: { id: timelineId },
        });

        if (!timeline) {
            throw new Error('Timeline not found');
        }

        // Get all opportunities for this timeline
        const opportunities = await prisma.opportunity.findMany({
            where: { timelineId, isActive: true },
            include: { station: true },
        });

        // Create a map of opportunity slots
        const slotsMap = new Map();
        opportunities.forEach(opp => {
            slotsMap.set(opp.id, opp.slotsAvailable);
        });

        // Get all applications for this timeline, sorted by student CGPA (descending)
        const applications = await prisma.application.findMany({
            where: {
                opportunity: { timelineId },
                status: { in: ['PENDING', 'SHORTLISTED', 'ACCEPTED'] },
            },
            include: {
                student: { include: { user: true } },
                opportunity: { include: { station: true } },
            },
            orderBy: [
                { student: { cgpa: 'desc' } },
                { preferenceOrder: 'asc' },
            ],
        });

        // Group applications by student
        const studentApplications = new Map();
        applications.forEach(app => {
            if (!studentApplications.has(app.studentId)) {
                studentApplications.set(app.studentId, []);
            }
            studentApplications.get(app.studentId).push(app);
        });

        // Sort students by CGPA
        const students = Array.from(studentApplications.keys());
        const studentData = await prisma.student.findMany({
            where: { id: { in: students } },
            orderBy: { cgpa: 'desc' },
        });

        // Process each student in CGPA order
        for (const student of studentData) {
            const apps = studentApplications.get(student.id) || [];

            // Sort applications by preference order
            apps.sort((a, b) => a.preferenceOrder - b.preferenceOrder);

            let allocated = false;

            for (const app of apps) {
                const availableSlots = slotsMap.get(app.opportunityId) || 0;

                // Check if opportunity has slots and student meets CGPA requirement
                if (availableSlots > 0 && student.cgpa >= app.opportunity.minCgpa) {
                    // Allocate student
                    try {
                        const allocation = await prisma.allocation.create({
                            data: {
                                studentId: student.id,
                                opportunityId: app.opportunityId,
                                stationId: app.opportunity.stationId,
                                type: app.opportunity.type,
                                status: 'ACTIVE',
                                startDate: timeline.startDate,
                                endDate: timeline.endDate,
                            },
                        });

                        // Update application status
                        await prisma.application.update({
                            where: { id: app.id },
                            data: { status: 'ALLOCATED' },
                        });

                        // Reject other applications by this student
                        await prisma.application.updateMany({
                            where: {
                                studentId: student.id,
                                id: { not: app.id },
                                opportunity: { timelineId },
                            },
                            data: { status: 'REJECTED' },
                        });

                        // Decrement available slots
                        slotsMap.set(app.opportunityId, availableSlots - 1);

                        results.allocated.push({
                            studentId: student.id,
                            studentName: student.name,
                            rollNumber: student.rollNumber,
                            opportunityTitle: app.opportunity.title,
                            stationName: app.opportunity.station.name,
                            preferenceOrder: app.preferenceOrder,
                        });

                        // Notify student
                        await createNotification(
                            app.student.user.id,
                            'Allocation Result',
                            `Congratulations! You have been allocated to ${app.opportunity.title} at ${app.opportunity.station.name}.`,
                            'SUCCESS'
                        );

                        allocated = true;
                        break;
                    } catch (error) {
                        results.errors.push({
                            studentId: student.id,
                            error: error.message,
                        });
                    }
                }
            }

            if (!allocated) {
                results.unallocated.push({
                    studentId: student.id,
                    studentName: student.name,
                    rollNumber: student.rollNumber,
                    cgpa: student.cgpa,
                    appliedCount: apps.length,
                });

                // Find user ID for notification
                const studentUser = await prisma.student.findUnique({
                    where: { id: student.id },
                    include: { user: true },
                });

                if (studentUser) {
                    await createNotification(
                        studentUser.user.id,
                        'Allocation Result',
                        'Unfortunately, you could not be allocated in this cycle. Please check with the PS office.',
                        'WARNING'
                    );
                }
            }
        }

        // Update remaining pending applications to rejected
        await prisma.application.updateMany({
            where: {
                opportunity: { timelineId },
                status: 'PENDING',
            },
            data: { status: 'REJECTED' },
        });

        return results;
    } catch (error) {
        console.error('Allocation algorithm error:', error);
        throw error;
    }
};

/**
 * Get allocation statistics for a timeline
 */
const getAllocationStats = async (timelineId) => {
    const [totalOpportunities, totalSlots, allocatedCount, applicationCount] = await Promise.all([
        prisma.opportunity.count({ where: { timelineId } }),
        prisma.opportunity.aggregate({
            where: { timelineId },
            _sum: { slotsAvailable: true },
        }),
        prisma.allocation.count({
            where: { opportunity: { timelineId } },
        }),
        prisma.application.count({
            where: { opportunity: { timelineId } },
        }),
    ]);

    return {
        totalOpportunities,
        totalSlots: totalSlots._sum.slotsAvailable || 0,
        allocatedCount,
        applicationCount,
        fillRate: totalSlots._sum.slotsAvailable
            ? ((allocatedCount / totalSlots._sum.slotsAvailable) * 100).toFixed(2)
            : 0,
    };
};

module.exports = {
    runAllocationAlgorithm,
    getAllocationStats,
};
