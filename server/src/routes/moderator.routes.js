const express = require("express");
const { body } = require("express-validator");
const moderatorController = require("../controllers/moderator.controller");
const { authenticate } = require("../middleware/auth");
const { isModerator } = require("../middleware/rbac");
const { validate } = require("../middleware/validation");

const router = express.Router();

router.use(authenticate);
router.use(isModerator);

router.get("/dashboard", moderatorController.getDashboardStats);
router.get("/stations", moderatorController.getStations);
router.get("/faculty", moderatorController.getFaculty);
router.get("/students", moderatorController.getStudents);
router.get("/reports", moderatorController.getReports);
router.post(
  "/reports",
  [
    body("reportType")
      .isIn(["STUDENT", "FACULTY", "STATION", "OPPORTUNITY", "OTHER"])
      .withMessage("Invalid report type"),
    body("targetId")
      .optional({ checkFalsy: true })
      .isString()
      .trim()
      .isLength({ min: 2 })
      .withMessage("Target ID must be at least 2 characters"),
    body("description")
      .trim()
      .isLength({ min: 10 })
      .withMessage("Description must be at least 10 characters"),
  ],
  validate,
  moderatorController.createReport,
);

module.exports = router;
