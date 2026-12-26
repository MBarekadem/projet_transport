
const express = require("express");
const router = express.Router();

const {
  getBusLines,
  getBusLineById,
  createBusLine,
  updateBusLine,
  deleteBusLine
} = require("../controllers/busLineController");

const { protect } = require("../middleware/authMiddleware");
const { allowRoles } = require("../middleware/roleMiddleware");

router.use(protect, allowRoles("admin"));

router.get("/", getBusLines);
router.get("/:id", getBusLineById);
router.post("/", createBusLine);
router.put("/:id", updateBusLine);
router.delete("/:id", deleteBusLine);

module.exports = router;
