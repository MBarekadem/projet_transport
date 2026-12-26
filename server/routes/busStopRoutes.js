
const express = require("express");
const router = express.Router();

const {
  getBusStops,
  getBusStopById,
  createBusStop,
  updateBusStop,
  deleteBusStop
} = require("../controllers/busStopController");

const { protect } = require("../middleware/authMiddleware");
const { allowRoles } = require("../middleware/roleMiddleware");

router.use(protect, allowRoles("admin"));

router.get("/", getBusStops);
router.get("/:id", getBusStopById);
router.post("/", createBusStop);
router.put("/:id", updateBusStop);
router.delete("/:id", deleteBusStop);

module.exports = router;
