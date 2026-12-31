
const express = require("express");
const router = express.Router();

const {
  createCheckoutSession,
} = require("../controllers/paymentController");

// Achat public : aucun compte passager nécessaire
router.post("/create-checkout-session", createCheckoutSession);

module.exports = router;
