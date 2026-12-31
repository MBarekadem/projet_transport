
const mongoose = require("mongoose");

const paymentSchema = new mongoose.Schema(
  {
    ticketType: {
      type: String,
      enum: ["single", "day", "weekly", "monthly"],
      required: true,
    },

    ticketName: {
      type: String,
      required: true,
      trim: true,
    },

    line: {
      type: String,
      required: true,
      trim: true,
    },

    quantity: {
      type: Number,
      required: true,
      min: 1,
      max: 10,
    },

    unitPrice: {
      type: Number,
      required: true,
      min: 0,
    },

    totalAmount: {
      type: Number,
      required: true,
      min: 0,
    },

    currency: {
      type: String,
      default: "usd",
      lowercase: true,
    },

    customerEmail: {
      type: String,
      trim: true,
      lowercase: true,
      default: null,
    },

    stripeSessionId: {
      type: String,
      unique: true,
      sparse: true,
    },

    paymentIntentId: {
      type: String,
      default: null,
    },

    status: {
      type: String,
      enum: ["pending", "paid", "failed", "cancelled"],
      default: "pending",
    },

    paidAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Payment", paymentSchema);
