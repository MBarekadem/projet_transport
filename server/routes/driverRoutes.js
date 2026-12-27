const express = require("express");
const router = express.Router();

const {
  getMyProfile,
  getMyCurrentTrips,
  startMyTrip,
  finishMyTrip,
  completeMyStop,
  reportMyDelay,
  reportMyIncident,
  updateMyLocation
} = require("../controllers/driverController");

const { protect } = require("../middleware/authMiddleware");
const { allowRoles } = require("../middleware/roleMiddleware");

// Toutes les routes sont réservées au chauffeur connecté.
router.use(protect, allowRoles("chauffeur"));

router.get("/me", getMyProfile);

router.get("/trips/current", getMyCurrentTrips);

router.patch("/trips/:id/start", startMyTrip);

router.patch("/trips/:id/finish", finishMyTrip);

router.patch(
  "/trips/:id/stops/:stopId/complete",
  completeMyStop
);

router.post("/trips/:id/delay", reportMyDelay);

router.post("/trips/:id/incident", reportMyIncident);

router.patch("/location", updateMyLocation);

module.exports = router;