
const express = require("express");
const router = express.Router();

const {
  getMyTrips,
  getMyCurrentTrip,
  startMyTrip,
  finishMyTrip,
  reportDelay
} = require("../controllers/driverTripController");

const { protect } = require("../middleware/authMiddleware");
const { allowRoles } = require("../middleware/roleMiddleware");

// Toutes les routes nécessitent une authentification chauffeur
router.use(protect, allowRoles("chauffeur"));

// Consulter ses propres trajets
router.get("/", getMyTrips);

// Consulter son trajet actuel
router.get("/current", getMyCurrentTrip);

// Démarrer un trajet
router.patch("/:id/start", startMyTrip);

// Terminer un trajet
router.patch("/:id/finish", finishMyTrip);

// Signaler un retard
router.patch("/:id/delay", reportDelay);

module.exports = router;
