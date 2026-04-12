const express = require("express");
const { body } = require("express-validator");
const assistantController = require("../controllers/assistant.controller");
const { authenticate } = require("../middleware/auth");
const { authorize } = require("../middleware/rbac");
const { validate } = require("../middleware/validation");

const router = express.Router();

router.use(authenticate);
router.use(authorize("STUDENT", "FACULTY", "STATION_MENTOR", "ADMIN"));

router.post(
  "/chat",
  [
    body("message")
      .isString()
      .trim()
      .isLength({ min: 2, max: 3000 })
      .withMessage("Message must be between 2 and 3000 characters."),
  ],
  validate,
  assistantController.chat,
);

module.exports = router;
