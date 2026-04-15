const express = require("express");
const { body } = require("express-validator");
const stationController = require("../controllers/station.controller");
const { validate } = require("../middleware/validation");
const { authenticate } = require("../middleware/auth");
const { isStationMentor, isAdmin } = require("../middleware/rbac");

const router = express.Router();

// Public routes (for browsing approved stations)
router.get("/public", stationController.getPublicStations);
router.get("/public/:id", stationController.getPublicStationDetails);

// Protected routes
router.use(authenticate);

// Station mentor routes
router.get("/profile", isStationMentor, stationController.getStationProfile);
router.put(
  "/profile",
  isStationMentor,
  [
    body("description").optional().trim(),
    body("website").optional().isURL(),
    body("contactPhone").optional(),
  ],
  validate,
  stationController.updateStationProfile,
);

// Opportunities
router.get(
  "/opportunities",
  isStationMentor,
  stationController.getOpportunities,
);
router.post(
  "/opportunities",
  isStationMentor,
  [
    body("title").trim().notEmpty(),
    body("type").isIn(["PS1", "PS2", "SUMMER_INTERNSHIP"]),
    body("slotsAvailable").isInt({ min: 1 }),
    body("durationWeeks").isInt({ min: 1 }),
    body("applicationDeadline").isISO8601(),
  ],
  validate,
  stationController.createOpportunity,
);
router.put(
  "/opportunities/:id",
  isStationMentor,
  stationController.updateOpportunity,
);
router.delete(
  "/opportunities/:id",
  isStationMentor,
  stationController.deleteOpportunity,
);

// Applications
router.get("/applications", isStationMentor, stationController.getApplications);
router.get(
  "/applications/:id",
  isStationMentor,
  stationController.getApplicationDetails,
);
router.patch(
  "/applications/:id/status",
  isStationMentor,
  [body("status").isIn(["SHORTLISTED", "ACCEPTED", "REJECTED"])],
  validate,
  stationController.updateApplicationStatus,
);

// Allocated students
router.get(
  "/students",
  isStationMentor,
  stationController.getAllocatedStudents,
);
router.get(
  "/students/:allocationId",
  isStationMentor,
  stationController.getStudentDetails,
);

// Feedback
router.post(
  "/feedback",
  isStationMentor,
  [
    body("allocationId").isUUID(),
    body("performanceRating").optional().isInt({ min: 1, max: 10 }),
    body("technicalSkills").optional().isInt({ min: 1, max: 10 }),
    body("softSkills").optional().isInt({ min: 1, max: 10 }),
  ],
  validate,
  stationController.submitFeedback,
);
router.patch(
  "/feedback/:allocationId/attendance",
  isStationMentor,
  stationController.confirmAttendance,
);
router.patch(
  "/feedback/:allocationId/completion",
  isStationMentor,
  stationController.confirmCompletion,
);

// Dashboard
router.get("/dashboard", isStationMentor, stationController.getDashboard);

// Station registration (for new companies)
router.post(
  "/register",
  authenticate,
  [
    body("name").trim().notEmpty(),
    body("type").isIn(["PS_STATION", "COMPANY"]),
    body("location").trim().notEmpty(),
    body("contactEmail").isEmail(),
  ],
  validate,
  stationController.registerStation,
);

module.exports = router;
