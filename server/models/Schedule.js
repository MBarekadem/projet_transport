const mongoose = require("mongoose");

const stopTimeSchema = new mongoose.Schema({
  stop: { type: mongoose.Schema.Types.ObjectId, ref: "BusStop", required: true },
  arrivalTime: { type: String, default: null },   // "HH:mm"
  departureTime: { type: String, default: null }  // "HH:mm"
}, { _id: false });

// Un "departure" = un voyage de la journée
const departureSchema = new mongoose.Schema({
  stopTimes: [stopTimeSchema]
});

const scheduleSchema = new mongoose.Schema({
  line: { type: mongoose.Schema.Types.ObjectId, ref: "BusLine", required: true },
  direction: { type: String, enum: ["aller", "retour"], required: true },
  daysOfWeek: [{ type: Number, min: 0, max: 6 }],
  departures: {
    type: [departureSchema],
    validate: [(v) => v.length > 0, "Ajoutez au moins un départ."]
  },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.model("Schedule", scheduleSchema);