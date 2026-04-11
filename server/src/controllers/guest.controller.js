const prisma = require("../config/database");

const getDashboardOverview = async (req, res, next) => {
  try {
    const [totalStations, totalOpportunities, openOpportunities] =
      await Promise.all([
        prisma.station.count({ where: { isApproved: true } }),
        prisma.opportunity.count({ where: { station: { isApproved: true } } }),
        prisma.opportunity.count({
          where: {
            isActive: true,
            applicationDeadline: { gte: new Date() },
            station: { isApproved: true },
          },
        }),
      ]);

    res.json({
      stats: {
        totalStations,
        totalOpportunities,
        openOpportunities,
      },
    });
  } catch (error) {
    next(error);
  }
};

const getStations = async (req, res, next) => {
  try {
    const { search, location, type } = req.query;

    const where = { isApproved: true };
    if (type) where.type = type;
    if (location) where.location = { contains: location };
    if (search) {
      where.OR = [
        { name: { contains: search } },
        { description: { contains: search } },
        { industry: { contains: search } },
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
        description: true,
        website: true,
        _count: {
          select: {
            opportunities: {
              where: {
                isActive: true,
                applicationDeadline: { gte: new Date() },
              },
            },
          },
        },
      },
      orderBy: { name: "asc" },
    });

    res.json({ stations });
  } catch (error) {
    next(error);
  }
};

const getOpportunities = async (req, res, next) => {
  try {
    const { type, search } = req.query;

    const where = {
      station: { isApproved: true },
      isActive: true,
    };

    if (type) where.type = type;
    if (search) {
      where.OR = [
        { title: { contains: search } },
        { description: { contains: search } },
        { station: { name: { contains: search } } },
      ];
    }

    const opportunities = await prisma.opportunity.findMany({
      where,
      include: {
        station: {
          select: {
            id: true,
            name: true,
            location: true,
            industry: true,
          },
        },
      },
      orderBy: { applicationDeadline: "asc" },
    });

    res.json({
      opportunities: opportunities.map((opportunity) => ({
        ...opportunity,
        isExpired: new Date(opportunity.applicationDeadline) < new Date(),
      })),
    });
  } catch (error) {
    next(error);
  }
};

const getOpportunityDetails = async (req, res, next) => {
  try {
    const opportunity = await prisma.opportunity.findFirst({
      where: {
        id: req.params.id,
        station: { isApproved: true },
      },
      include: {
        station: {
          select: {
            id: true,
            name: true,
            location: true,
            industry: true,
            website: true,
          },
        },
        timeline: {
          select: {
            id: true,
            name: true,
            type: true,
            startDate: true,
            endDate: true,
          },
        },
      },
    });

    if (!opportunity) {
      return res.status(404).json({ error: "Opportunity not found" });
    }

    return res.json({
      opportunity: {
        ...opportunity,
        isExpired: new Date(opportunity.applicationDeadline) < new Date(),
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDashboardOverview,
  getStations,
  getOpportunities,
  getOpportunityDetails,
};
