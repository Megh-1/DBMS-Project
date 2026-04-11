const express = require("express");
const { body, query } = require("express-validator");
const adminController = require("../controllers/admin.controller");
const { validate } = require("../middleware/validation");
const { authenticate } = require("../middleware/auth");
const { isAdmin } = require("../middleware/rbac");

const router = express.Router();

router.use(authenticate);
router.use(isAdmin);

// Dashboard & Analytics
router.get("/dashboard", adminController.getDashboard);
router.get("/analytics", adminController.getAnalytics);
router.get("/reports", adminController.generateReports);

// Academic Timelines
router.get("/timelines", adminController.getTimelines);
router.post(
  "/timelines",
  [
    body("name").trim().notEmpty(),
    body("type").isIn(["PS1", "PS2", "SUMMER"]),
    body("academicYear").trim().notEmpty(),
    body("applicationStart").isISO8601(),
    body("applicationEnd").isISO8601(),
    body("allocationDate").isISO8601(),
    body("startDate").isISO8601(),
    body("endDate").isISO8601(),
  ],
  validate,
  adminController.createTimeline,
);
router.put("/timelines/:id", adminController.updateTimeline);
router.delete("/timelines/:id", adminController.deleteTimeline);

// Stations Management
router.get("/stations", adminController.getStations);
router.get("/stations/pending", adminController.getPendingStations);
router.patch("/stations/:id/approve", adminController.approveStation);
router.patch("/stations/:id/reject", adminController.rejectStation);

// Faculty Assignment
router.get("/faculty", adminController.getFaculty);
router.get("/faculty-assignments", adminController.getFacultyAssignments);
router.post(
  "/faculty-assignments",
  [body("facultyId").isUUID(), body("stationId").isUUID()],
  validate,
  adminController.assignFacultyToStation,
);
router.delete(
  "/faculty-assignments/:id",
  adminController.removeFacultyAssignment,
);

// Allocation
router.get("/allocations", adminController.getAllocations);
router.post(
  "/allocations/run",
  [body("timelineId").isUUID()],
  validate,
  adminController.runAllocation,
);
router.post(
  "/allocations/manual",
  [body("studentId").isUUID(), body("opportunityId").isUUID()],
  validate,
  adminController.createManualAllocation,
);
router.patch("/allocations/:id", adminController.updateAllocation);

// Grading
router.get("/grading-schemes", adminController.getGradingSchemes);
router.post("/grading-schemes", adminController.createGradingScheme);
router.put("/grading-schemes/:id", adminController.updateGradingScheme);
router.get("/credit-rules", adminController.getCreditRules);
router.post("/credit-rules", adminController.createCreditRule);
router.put("/credit-rules/:id", adminController.updateCreditRule);

// Grades Management
router.get("/grades/pending", adminController.getPendingGrades);
router.post(
  "/grades/publish",
  [body("gradeIds").isArray()],
  validate,
  adminController.publishGrades,
);

// Users Management
router.get("/users", adminController.getUsers);
router.patch(
  "/users/:id/status",
  [body("isActive").isBoolean()],
  validate,
  adminController.updateUserStatus,
);
router.get("/moderators", adminController.getModerators);
router.get("/moderator-reports", adminController.getModeratorReports);

// Audit Logs
router.get("/audit-logs", adminController.getAuditLogs);

// Compliance & Reports
router.get("/compliance", adminController.getComplianceReport);

module.exports = router;
