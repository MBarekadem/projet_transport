
const express = require("express");
const router = express.Router();

const {
  getTrips,
  getTripById,
  createTrip,
  updateTrip,
  deleteTrip
} = require("../controllers/tripController");

const { protect } = require("../middleware/authMiddleware");
const { allowRoles } = require("../middleware/roleMiddleware");

router.use(protect, allowRoles("admin"));

router.get("/", getTrips);
router.get("/:id", getTripById);
router.post("/", createTrip);
router.put("/:id", updateTrip);
router.delete("/:id", deleteTrip);

module.exports = router;
