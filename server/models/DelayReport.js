const mongoose = require("mongoose");

const delayReportSchema = new mongoose.Schema(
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
    reason: {
      type: String,
      required: true,
      trim: true
    },
    description: {
      type: String,
      trim: true,
      default: ""
    },
    delayMinutes: {
      type: Number,
      min: 1,
      default: null
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("DelayReport", delayReportSchema);