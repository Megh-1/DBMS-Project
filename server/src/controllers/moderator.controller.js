const prisma = require("../config/database");

const getDashboardStats = async (req, res, next) => {
  try {
    const [totalStations, totalFaculty, totalStudents, pendingReports] =
      await Promise.all([
        prisma.station.count({ where: { isApproved: true } }),
        prisma.faculty.count(),
        prisma.student.count(),
        prisma.moderatorReport.count({ where: { status: "PENDING" } }),
      ]);

    res.json({
      stats: {
        totalStations,
        totalFaculty,
        totalStudents,
        pendingReports,
      },
    });
  } catch (error) {
    next(error);
  }
};

const getStations = async (req, res, next) => {
  try {
    const stations = await prisma.station.findMany({
      include: {
        mentors: {
          select: {
            id: true,
            name: true,
            designation: true,
          },
        },
        _count: {
          select: {
            opportunities: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    res.json({ stations });
  } catch (error) {
    next(error);
  }
};

const getFaculty = async (req, res, next) => {
  try {
    const faculty = await prisma.faculty.findMany({
      include: {
        user: { select: { email: true, isActive: true } },
        _count: {
          select: {
            stationAssignments: true,
            evaluations: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    res.json({ faculty });
  } catch (error) {
    next(error);
  }
};

const getStudents = async (req, res, next) => {
  try {
    const students = await prisma.student.findMany({
      include: {
        user: { select: { email: true, isActive: true } },
        _count: {
          select: {
            applications: true,
            allocations: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    res.json({ students });
  } catch (error) {
    next(error);
  }
};

const createReport = async (req, res, next) => {
  try {
    const { reportType, targetId, description } = req.body;

    const report = await prisma.moderatorReport.create({
      data: {
        reporterId: req.user.id,
        reportType,
        targetId: targetId || null,
        description,
      },
    });

    res.status(201).json({
      message: "Report submitted to admin for review",
      report,
    });
  } catch (error) {
    next(error);
  }
};

const getReports = async (req, res, next) => {
  try {
    const reports = await prisma.moderatorReport.findMany({
      where: { reporterId: req.user.id },
      include: {
        reviewedBy: {
          select: {
            email: true,
            role: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    res.json({ reports });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDashboardStats,
  getStations,
  getFaculty,
  getStudents,
  createReport,
  getReports,
};
