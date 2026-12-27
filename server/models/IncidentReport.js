const mongoose = require("mongoose");

const incidentReportSchema = new mongoose.Schema(
  {
    trip: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Trip",
      required: true
    },
    driver: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Chouffeur",
      required: true
    },
    type: {
      type: String,
      enum: [
        "mechanical",
        "accident",
        "safety",
        "passenger",
        "other"
      ],
      default: "other"
    },
    description: {
      type: String,
      required: true,
      trim: true
    },
    severity: {
      type: String,
      enum: ["low", "medium", "high"],
      default: "medium"
    },
    status: {
      type: String,
      enum: ["pending", "in_progress", "resolved"],
      default: "pending"
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("IncidentReport", incidentReportSchema);