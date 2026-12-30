
const express = require("express");
const router = express.Router();

const {
  // Profil
  getMyProfile,
  updateMyProfile,

  // Lignes
  getMyLines,

  // Trajets
  getMyTrips,
  getMyCurrentTrips,
  startMyTrip,
  finishMyTrip,
  completeMyStop,

  // Retards et incidents
  reportMyDelay,
  reportMyIncident,

  // Bus et GPS
  getMyBus,
  updateMyLocation

} = require("../controllers/driverController");

const { protect } = require("../middleware/authMiddleware");
const { allowRoles } = require("../middleware/roleMiddleware");

// Toutes les routes sont réservées au chauffeur connecté.
router.use(protect, allowRoles("chauffeur"));

// ---------------------------------------------
// PROFIL
// ---------------------------------------------
router.get("/me", getMyProfile);
router.patch("/me", updateMyProfile);

// ---------------------------------------------
// LIGNES
// ---------------------------------------------
router.get("/lines", getMyLines);

// ---------------------------------------------
// BUS
// ---------------------------------------------
router.get("/bus", getMyBus);

// ---------------------------------------------
// TRAJETS
// ---------------------------------------------
router.get("/trips", getMyTrips);
router.get("/trips/current", getMyCurrentTrips);

router.patch("/trips/:id/start", startMyTrip);
router.patch("/trips/:id/finish", finishMyTrip);

router.patch(
  "/trips/:id/stops/:stopId/complete",
  completeMyStop
);

// ---------------------------------------------
// RETARDS ET INCIDENTS
// ---------------------------------------------
router.post("/trips/:id/delay", reportMyDelay);
router.post("/trips/:id/incident", reportMyIncident);

// ---------------------------------------------
// POSITION GPS
// ---------------------------------------------
router.patch("/location", updateMyLocation);

module.exports = router;
