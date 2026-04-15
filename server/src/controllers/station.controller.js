const prisma = require("../config/database");
const {
  createNotification,
  createBulkNotifications,
} = require("../services/notification.service");

/**
 * Get public stations list
 */
const getPublicStations = async (req, res, next) => {
  try {
    const { type, industry, location, search } = req.query;

    const where = { isApproved: true };
    if (type) where.type = type;
    if (industry) where.industry = { contains: industry };
    if (location) where.location = { contains: location };
    if (search) {
      where.OR = [
        { name: { contains: search } },
        { description: { contains: search } },
      ];
    }

    const stations = await prisma.station.findMany({
      where,
      select: {
        id: true,
        name: true,
        type: true,
        industry: true,
        location: true,
        website: true,
        _count: { select: { opportunities: { where: { isActive: true } } } },
      },
    });

    res.json({ stations });
  } catch (error) {
    next(error);
  }
};

/**
 * Get public station details
 */
const getPublicStationDetails = async (req, res, next) => {
  try {
    const station = await prisma.station.findFirst({
      where: { id: req.params.id, isApproved: true },
      include: {
        opportunities: {
          where: { isActive: true, applicationDeadline: { gte: new Date() } },
          select: {
            id: true,
            title: true,
            type: true,
            slotsAvailable: true,
            stipend: true,
            durationWeeks: true,
            applicationDeadline: true,
          },
        },
      },
    });

    if (!station) {
      return res.status(404).json({ error: "Station not found" });
    }

    res.json({ station });
  } catch (error) {
    next(error);
  }
};

/**
 * Get station profile (for mentor)
 */
const getStationProfile = async (req, res, next) => {
  try {
    const mentor = await prisma.stationMentor.findUnique({
      where: { userId: req.user.id },
      include: { station: true },
    });

    if (!mentor) {
      return res.status(404).json({ error: "Mentor profile not found" });
    }

    res.json({ station: mentor.station, mentor });
  } catch (error) {
    next(error);
  }
};

/**
 * Update station profile
 */
const updateStationProfile = async (req, res, next) => {
  try {
    const mentor = await prisma.stationMentor.findUnique({
      where: { userId: req.user.id },
    });

    const station = await prisma.station.update({
      where: { id: mentor.stationId },
      data: req.body,
    });

    res.json({ message: "Station profile updated", station });
  } catch (error) {
    next(error);
  }
};

/**
 * Get opportunities
 */
const getOpportunities = async (req, res, next) => {
  try {
    const mentor = await prisma.stationMentor.findUnique({
      where: { userId: req.user.id },
    });

    const opportunities = await prisma.opportunity.findMany({
      where: { stationId: mentor.stationId },
      include: {
        timeline: { select: { name: true, type: true } },
        _count: { select: { applications: true, allocations: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    res.json({ opportunities });
  } catch (error) {
    next(error);
  }
};

/**
 * Create opportunity
 */
const createOpportunity = async (req, res, next) => {
  try {
    const mentor = await prisma.stationMentor.findUnique({
      where: { userId: req.user.id },
      include: { station: true },
    });

    if (!mentor.station.isApproved) {
      return res
        .status(403)
        .json({
          error: "Station must be approved before posting opportunities",
        });
    }

    // Find active timeline for this type
    const timeline = await prisma.academicTimeline.findFirst({
      where: {
        type: req.body.type === "SUMMER_INTERNSHIP" ? "SUMMER" : req.body.type,
        isActive: true,
      },
    });

    if (!timeline) {
      return res
        .status(400)
        .json({ error: "No active timeline found for this opportunity type" });
    }

    const opportunity = await prisma.opportunity.create({
      data: {
        ...req.body,
        stationId: mentor.stationId,
        timelineId: timeline.id,
        applicationDeadline: new Date(req.body.applicationDeadline),
      },
    });

    res.status(201).json({ message: "Opportunity created", opportunity });
  } catch (error) {
    next(error);
  }
};

/**
 * Update opportunity
 */
const updateOpportunity = async (req, res, next) => {
  try {
    const mentor = await prisma.stationMentor.findUnique({
      where: { userId: req.user.id },
    });

    const opportunity = await prisma.opportunity.findFirst({
      where: { id: req.params.id, stationId: mentor.stationId },
    });

    if (!opportunity) {
      return res.status(404).json({ error: "Opportunity not found" });
    }

    const updated = await prisma.opportunity.update({
      where: { id: opportunity.id },
      data: req.body,
    });

    res.json({ message: "Opportunity updated", opportunity: updated });
  } catch (error) {
    next(error);
  }
};

/**
 * Delete opportunity
 */
const deleteOpportunity = async (req, res, next) => {
  try {
    const mentor = await prisma.stationMentor.findUnique({
      where: { userId: req.user.id },
    });

    const opportunity = await prisma.opportunity.findFirst({
      where: { id: req.params.id, stationId: mentor.stationId },
      include: { _count: { select: { allocations: true } } },
    });

    if (!opportunity) {
      return res.status(404).json({ error: "Opportunity not found" });
    }

    if (opportunity._count.allocations > 0) {
      return res
        .status(400)
        .json({ error: "Cannot delete opportunity with active allocations" });
    }

    await prisma.opportunity.delete({ where: { id: opportunity.id } });

    res.json({ message: "Opportunity deleted" });
  } catch (error) {
    next(error);
  }
};

/**
 * Get applications
 */
const getApplications = async (req, res, next) => {
  try {
    const mentor = await prisma.stationMentor.findUnique({
      where: { userId: req.user.id },
    });

    const applications = await prisma.application.findMany({
      where: { opportunity: { stationId: mentor.stationId } },
      include: {
        student: {
          select: {
            name: true,
            rollNumber: true,
            cgpa: true,
            department: true,
            resumeUrl: true,
          },
        },
        opportunity: { select: { title: true, type: true } },
      },
      orderBy: { appliedAt: "desc" },
    });

    res.json({ applications });
  } catch (error) {
    next(error);
  }
};

/**
 * Get application details with full student profile
 */
const getApplicationDetails = async (req, res, next) => {
  try {
    const mentor = await prisma.stationMentor.findUnique({
      where: { userId: req.user.id },
    });

    const application = await prisma.application.findFirst({
      where: {
        id: req.params.id,
        opportunity: { stationId: mentor.stationId },
      },
      include: {
        student: {
          select: {
            id: true,
            name: true,
            rollNumber: true,
            department: true,
            branch: true,
            cgpa: true,
            semester: true,
            yearOfStudy: true,
            resumeUrl: true,
            phone: true,
            address: true,
            eligibilityStatus: true,
            user: {
              select: {
                email: true,
              },
            },
          },
        },
        opportunity: {
          select: {
            id: true,
            title: true,
            type: true,
            durationWeeks: true,
            requiredSkills: true,
            minCgpa: true,
          },
        },
      },
    });

    if (!application) {
      return res.status(404).json({ error: "Application not found" });
    }

    res.json({ application });
  } catch (error) {
    next(error);
  }
};

/**
 * Update application status
 */
const updateApplicationStatus = async (req, res, next) => {
  try {
    const mentor = await prisma.stationMentor.findUnique({
      where: { userId: req.user.id },
    });

    const application = await prisma.application.findFirst({
      where: {
        id: req.params.id,
        opportunity: { stationId: mentor.stationId },
      },
      include: { student: { include: { user: true } }, opportunity: true },
    });

    if (!application) {
      return res.status(404).json({ error: "Application not found" });
    }

    const updated = await prisma.application.update({
      where: { id: application.id },
      data: { status: req.body.status },
    });

    // Notify student
    await createNotification(
      application.student.user.id,
      "Application Status Updated",
      `Your application for ${application.opportunity.title} has been ${req.body.status.toLowerCase()}.`,
      req.body.status === "ACCEPTED" ? "SUCCESS" : "INFO",
    );

    res.json({ message: "Application status updated", application: updated });
  } catch (error) {
    next(error);
  }
};

/**
 * Get allocated students
 */
const getAllocatedStudents = async (req, res, next) => {
  try {
    const mentor = await prisma.stationMentor.findUnique({
      where: { userId: req.user.id },
    });

    const allocations = await prisma.allocation.findMany({
      where: { stationId: mentor.stationId },
      include: {
        student: true,
        opportunity: { select: { title: true, type: true } },
        stationFeedback: true,
        progressReports: { orderBy: { weekNumber: "desc" }, take: 1 },
      },
      orderBy: { allocatedAt: "desc" },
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
    const mentor = await prisma.stationMentor.findUnique({
      where: { userId: req.user.id },
    });

    const allocation = await prisma.allocation.findFirst({
      where: { id: req.params.allocationId, stationId: mentor.stationId },
      include: {
        student: {
          select: {
            id: true,
            name: true,
            rollNumber: true,
            department: true,
            branch: true,
            cgpa: true,
            semester: true,
            yearOfStudy: true,
            resumeUrl: true,
            phone: true,
            address: true,
            eligibilityStatus: true,
            user: {
              select: {
                email: true,
              },
            },
          },
        },
        opportunity: {
          select: {
            id: true,
            title: true,
            type: true,
            durationWeeks: true,
            requiredSkills: true,
            minCgpa: true,
          },
        },
        progressReports: { orderBy: { weekNumber: "asc" } },
        stationFeedback: true,
        evaluations: true,
      },
    });

    if (!allocation) {
      return res.status(404).json({ error: "Allocation not found" });
    }

    res.json({ allocation });
  } catch (error) {
    next(error);
  }
};

/**
 * Submit feedback
 */
const submitFeedback = async (req, res, next) => {
  try {
    const mentor = await prisma.stationMentor.findUnique({
      where: { userId: req.user.id },
    });
    const {
      allocationId,
      performanceRating,
      technicalSkills,
      softSkills,
      comments,
    } = req.body;

    const allocation = await prisma.allocation.findFirst({
      where: { id: allocationId, stationId: mentor.stationId },
    });

    if (!allocation) {
      return res.status(404).json({ error: "Allocation not found" });
    }

    const feedback = await prisma.stationFeedback.upsert({
      where: {
        allocationId_stationId: { allocationId, stationId: mentor.stationId },
      },
      update: { performanceRating, technicalSkills, softSkills, comments },
      create: {
        allocationId,
        stationId: mentor.stationId,
        performanceRating,
        technicalSkills,
        softSkills,
        comments,
      },
    });

    res.json({ message: "Feedback submitted", feedback });
  } catch (error) {
    next(error);
  }
};

/**
 * Confirm attendance
 */
const confirmAttendance = async (req, res, next) => {
  try {
    const mentor = await prisma.stationMentor.findUnique({
      where: { userId: req.user.id },
    });

    const feedback = await prisma.stationFeedback.upsert({
      where: {
        allocationId_stationId: {
          allocationId: req.params.allocationId,
          stationId: mentor.stationId,
        },
      },
      update: { attendanceConfirmed: true },
      create: {
        allocationId: req.params.allocationId,
        stationId: mentor.stationId,
        attendanceConfirmed: true,
      },
    });

    res.json({ message: "Attendance confirmed", feedback });
  } catch (error) {
    next(error);
  }
};

/**
 * Confirm completion
 */
const confirmCompletion = async (req, res, next) => {
  try {
    const mentor = await prisma.stationMentor.findUnique({
      where: { userId: req.user.id },
    });

    const feedback = await prisma.stationFeedback.upsert({
      where: {
        allocationId_stationId: {
          allocationId: req.params.allocationId,
          stationId: mentor.stationId,
        },
      },
      update: { completionConfirmed: true },
      create: {
        allocationId: req.params.allocationId,
        stationId: mentor.stationId,
        completionConfirmed: true,
      },
    });

    // Update allocation status
    await prisma.allocation.update({
      where: { id: req.params.allocationId },
      data: { status: "COMPLETED" },
    });

    res.json({ message: "Completion confirmed", feedback });
  } catch (error) {
    next(error);
  }
};

/**
 * Get dashboard
 */
const getDashboard = async (req, res, next) => {
  try {
    const mentor = await prisma.stationMentor.findUnique({
      where: { userId: req.user.id },
      include: { station: true },
    });

    const [
      activeOpportunities,
      pendingApplications,
      activeStudents,
      completedStudents,
    ] = await Promise.all([
      prisma.opportunity.count({
        where: { stationId: mentor.stationId, isActive: true },
      }),
      prisma.application.count({
        where: {
          opportunity: { stationId: mentor.stationId },
          status: "PENDING",
        },
      }),
      prisma.allocation.count({
        where: { stationId: mentor.stationId, status: "ACTIVE" },
      }),
      prisma.allocation.count({
        where: { stationId: mentor.stationId, status: "COMPLETED" },
      }),
    ]);

    res.json({
      station: mentor.station,
      stats: {
        activeOpportunities,
        pendingApplications,
        activeStudents,
        completedStudents,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Register new station
 */
const registerStation = async (req, res, next) => {
  try {
    const {
      name,
      type,
      industry,
      location,
      description,
      website,
      contactEmail,
      contactPhone,
      mentorName,
      mentorDesignation,
    } = req.body;

    // Create station (pending approval)
    const station = await prisma.station.create({
      data: {
        name,
        type,
        industry,
        location,
        description,
        website,
        contactEmail,
        contactPhone,
        isApproved: false,
      },
    });

    // Update user to station mentor role and create mentor profile
    await prisma.user.update({
      where: { id: req.user.id },
      data: {
        role: "STATION_MENTOR",
        stationMentor: {
          create: {
            stationId: station.id,
            name: mentorName || "Station Mentor",
            designation: mentorDesignation || "Mentor",
          },
        },
      },
    });

    // Notify admin about new station
    const admins = await prisma.user.findMany({ where: { role: "ADMIN" } });
    await createBulkNotifications(
      admins.map((a) => a.id),
      "New Station Registration",
      `${name} has registered and is pending approval.`,
      "INFO",
    );

    res
      .status(201)
      .json({
        message: "Station registered. Pending admin approval.",
        station,
      });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getPublicStations,
  getPublicStationDetails,
  getStationProfile,
  updateStationProfile,
  getOpportunities,
  createOpportunity,
  updateOpportunity,
  deleteOpportunity,
  getApplications,
  getApplicationDetails,
  updateApplicationStatus,
  getAllocatedStudents,
  getStudentDetails,
  submitFeedback,
  confirmAttendance,
  confirmCompletion,
  getDashboard,
  registerStation,
};
