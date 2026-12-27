const mongoose = require("mongoose");

const tripSchema = new mongoose.Schema({
  bus: { type: mongoose.Schema.Types.ObjectId, ref: "Bus", required: true },
  driver: { type: mongoose.Schema.Types.ObjectId, ref: "Chauffeur", required: true },
  line: { type: mongoose.Schema.Types.ObjectId, ref: "BusLine", required: true },
  departureTime: { type: Date, required: true },
  expectedArrivalTime: Date,
  actualArrivalTime: Date,
  status: {
  type: String,
  enum: [
    "scheduled",
    "in_progress",
    "completed",
    "cancelled",
    "delayed"
  ],
  default: "scheduled"
},
  actualDepartureTime: {
  type: Date,
  default: null
},

completedStops: [{
  type: mongoose.Schema.Types.ObjectId,
  ref: "BusStop"
}],
}, { timestamps: true });

module.exports = mongoose.model("Trip", tripSchema);
