
const express = require("express");
const router = express.Router();

const {
  getSchedules,
  getScheduleById,
  createSchedule,
  updateSchedule,
  deleteSchedule
} = require("../controllers/scheduleController");

const { protect } = require("../middleware/authMiddleware");
const { allowRoles } = require("../middleware/roleMiddleware");

// Protection de toutes les routes
router.use(protect, allowRoles("admin"));

// Consulter tous les plannings
router.get("/", getSchedules);

// Consulter un planning
router.get("/:id", getScheduleById);

// Créer un planning
router.post("/", createSchedule);

// Modifier un planning
router.put("/:id", updateSchedule);

// Supprimer un planning
router.delete("/:id", deleteSchedule);

module.exports = router;
