const express = require("express");
const cors = require("cors");

const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");
const busRoutes = require("./routes/busRoutes");
const busLineRoutes = require("./routes/busLineRoutes");
const busStopRoutes = require("./routes/busStopRoutes");
const tripRoutes = require("./routes/tripRoutes");
const ticketRoutes = require("./routes/ticketRoutes");
const notificationRoutes = require("./routes/notificationRoutes");
const complaintRoutes = require("./routes/complaintRoutes");
const scheduleRoutes = require("./routes/scheduleRoutes");
const driverTripRoutes = require("./routes/driverTripRoutes");
const driverRoutes = require("./routes/driverRoutes");
const publicRoutes = require("./routes/publicRoutes");
const { notFound, errorHandler } = require("./middleware/errorMiddleware");

const app = express();

app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5173" }));
app.use(express.json({ limit: "15mb" }));
app.use(express.urlencoded({
  extended: true,
  limit: "15mb"
}));

app.get("/api/health", (req, res) => {
  res.json({ success: true, message: "Smart TUN_MOVE API is running" });
});

app.use("/api/public", publicRoutes);

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/buses", busRoutes);
app.use("/api/lines", busLineRoutes);
app.use("/api/stops", busStopRoutes);
app.use("/api/trips", tripRoutes);
app.use("/api/tickets", ticketRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/complaints", complaintRoutes);
app.use("/api/schedules", scheduleRoutes);
app.use("/api/driver-trips", driverTripRoutes);
app.use("/api/driver", driverRoutes);
const paymentRoutes = require("./routes/paymentRoutes");
const {
  handleStripeWebhook,
} = require("./controllers/paymentController");

// Webhook Stripe : avant express.json()
app.post(
  "/api/payments/webhook",
  express.raw({ type: "application/json" }),
  handleStripeWebhook
);

// Middlewares JSON
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes paiement
app.use("/api/payments", paymentRoutes);
app.use(notFound);
app.use(errorHandler);

module.exports = app;
