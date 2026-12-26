
const express = require("express");
const router = express.Router();

const {
  getBuses,
  getBusById,
  createBus,
  updateBus,
  deleteBus
} = require("../controllers/busController");

const { protect } = require("../middleware/authMiddleware");
const { allowRoles } = require("../middleware/roleMiddleware");

// Toutes les opérations sont réservées à l'administrateur
router.get("/", protect, allowRoles("admin"), getBuses);

router.get("/:id", protect, allowRoles("admin"), getBusById);

router.post("/", protect, allowRoles("admin"), createBus);

router.put("/:id", protect, allowRoles("admin"), updateBus);

router.delete("/:id", protect, allowRoles("admin"), deleteBus);

module.exports = router;
