
const Stripe = require("stripe");
const Payment = require("../models/Payment");

const stripe = Stripe(process.env.STRIPE_SECRET_KEY);

// Prix de démonstration en centimes USD
const TICKETS = {
  single: {
    name: "Single Ride Ticket",
    price: 120, // 1.20 USD
  },

  day: {
    name: "Day Explorer Pass",
    price: 450, // 4.50 USD
  },

  weekly: {
    name: "Weekly Commuter Pass",
    price: 1800, // 18.00 USD
  },

  monthly: {
    name: "Monthly TUN_PASS",
    price: 5500, // 55.00 USD
  },
};

/**
 * Créer une session Stripe Checkout.
 * Route publique : aucun compte passager n'est nécessaire.
 */
const createCheckoutSession = async (req, res) => {
  let payment;

  try {
    const { ticketType, quantity, line, email } = req.body;

    // Vérifier le type de billet
    const ticket = TICKETS[ticketType];

    if (!ticket) {
      return res.status(400).json({
        success: false,
        message: "Type de billet invalide.",
      });
    }

    // Vérifier la quantité
    const parsedQuantity = Number(quantity);

    if (
      !Number.isInteger(parsedQuantity) ||
      parsedQuantity < 1 ||
      parsedQuantity > 10
    ) {
      return res.status(400).json({
        success: false,
        message: "La quantité doit être comprise entre 1 et 10.",
      });
    }

    // Vérifier la ligne de bus
    if (!line || typeof line !== "string" || !line.trim()) {
      return res.status(400).json({
        success: false,
        message: "Veuillez sélectionner une ligne de bus.",
      });
    }

    // Vérifier l'adresse email si elle est fournie
    const customerEmail =
      typeof email === "string" && email.trim()
        ? email.trim().toLowerCase()
        : null;

    if (
      customerEmail &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail)
    ) {
      return res.status(400).json({
        success: false,
        message: "Adresse email invalide.",
      });
    }

    const frontendUrl = process.env.CLIENT_URL;

    if (!frontendUrl) {
      throw new Error("FRONTEND_URL n'est pas configurée.");
    }

    // Enregistrer le paiement en attente dans MongoDB
    payment = await Payment.create({
      ticketType,
      ticketName: ticket.name,
      line: line.trim(),
      quantity: parsedQuantity,
      unitPrice: ticket.price / 100,
      totalAmount: (ticket.price * parsedQuantity) / 100,
      currency: "usd",
      customerEmail,
      status: "pending",
    });

    // Créer la session Stripe Checkout
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      payment_method_types: ["card"],

      line_items: [
        {
          price_data: {
            currency: "usd",

            product_data: {
              name: ticket.name,
              description: `TUN_MOVE - Ligne ${line.trim()}`,
            },

            unit_amount: ticket.price,
          },

          quantity: parsedQuantity,
        },
      ],

      customer_email: customerEmail || undefined,

      metadata: {
        paymentId: payment._id.toString(),
        ticketType,
        line: line.trim(),
      },

      success_url: `${frontendUrl}/payment/success?session_id={CHECKOUT_SESSION_ID}`,

      cancel_url: `${frontendUrl}/payment/cancel`,
    });

    // Enregistrer l'identifiant de la session Stripe
    payment.stripeSessionId = session.id;
    await payment.save();

    return res.status(201).json({
      success: true,
      message: "Session de paiement créée avec succès.",
      url: session.url,
      sessionId: session.id,
      paymentId: payment._id,
    });
  } catch (error) {
    console.error("Erreur création paiement Stripe :", error);

    // Si le paiement a été créé mais que Stripe a échoué,
    // marquer la tentative comme échouée.
    if (payment) {
      payment.status = "failed";
      await payment.save().catch((saveError) => {
        console.error("Erreur sauvegarde paiement :", saveError);
      });
    }

    return res.status(500).json({
      success: false,
      message: "Impossible de créer la session de paiement.",
      error:
        process.env.NODE_ENV === "development"
          ? error.message
          : undefined,
    });
  }
};

/**
 * Webhook Stripe.
 * Cette fonction doit recevoir le corps brut de la requête.
 */
const handleStripeWebhook = async (req, res) => {
  const signature = req.headers["stripe-signature"];
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!webhookSecret) {
    console.error("STRIPE_WEBHOOK_SECRET n'est pas configurée.");

    return res.status(500).json({
      success: false,
      message: "Configuration webhook manquante.",
    });
  }

  let event;

  try {
    event = stripe.webhooks.constructEvent(
      req.body,
      signature,
      webhookSecret
    );
  } catch (error) {
    console.error("Signature webhook invalide :", error.message);

    return res.status(400).send(`Webhook Error: ${error.message}`);
  }

  try {
    const session = event.data.object;

    switch (event.type) {
      // Paiement confirmé par Stripe
      case "checkout.session.completed": {
        if (session.payment_status !== "paid") {
          break;
        }

        const paymentId = session.metadata?.paymentId;

        if (!paymentId) {
          console.error("paymentId absent des métadonnées Stripe.");
          break;
        }

        await Payment.findByIdAndUpdate(
          paymentId,
          {
            $set: {
              status: "paid",
              paidAt: new Date(),
              stripeSessionId: session.id,
              paymentIntentId: session.payment_intent || null,
              customerEmail:
                session.customer_details?.email || undefined,
            },
          },
          { new: true }
        );

        console.log("Paiement confirmé :", paymentId);
        break;
      }

      // Session abandonnée ou expirée
      case "checkout.session.expired": {
        const paymentId = session.metadata?.paymentId;

        if (paymentId) {
          await Payment.updateOne(
            { _id: paymentId, status: "pending" },
            { $set: { status: "cancelled" } }
          );
        }

        console.log("Session Stripe expirée :", session.id);
        break;
      }

      // Paiement asynchrone refusé
      case "checkout.session.async_payment_failed": {
        const paymentId = session.metadata?.paymentId;

        if (paymentId) {
          await Payment.updateOne(
            { _id: paymentId, status: "pending" },
            { $set: { status: "failed" } }
          );
        }

        console.log("Paiement Stripe échoué :", session.id);
        break;
      }

      default:
        console.log("Événement Stripe ignoré :", event.type);
    }

    return res.status(200).json({
      received: true,
    });
  } catch (error) {
    console.error("Erreur traitement webhook :", error);

    return res.status(500).json({
      success: false,
      message: "Erreur lors du traitement du webhook.",
    });
  }
};

module.exports = {
  createCheckoutSession,
  handleStripeWebhook,
};
