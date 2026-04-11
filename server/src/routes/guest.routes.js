const express = require("express");
const guestController = require("../controllers/guest.controller");
const { validateGuestToken } = require("../middleware/guestAuth");

const router = express.Router();

router.use(validateGuestToken);

router.get("/dashboard", guestController.getDashboardOverview);
router.get("/stations", guestController.getStations);
router.get("/opportunities", guestController.getOpportunities);
router.get("/opportunities/:id", guestController.getOpportunityDetails);

module.exports = router;
