
const mongoose = require("mongoose");
const Trip = require("../models/Trip");
const Bus = require("../models/Bus");
const Chauffeur = require("../models/Chouffeur");
const asyncHandler = require("../utils/asyncHandler");

const populateTrip = (query) => {
  return query
    .populate("bus", "registrationNumber label status currentLocation")
    .populate("driver", "nom prenom email telephone disponibilite")
    .populate({
      path: "line",
      select: "code name origin destination stops",
      populate: { path: "stops" }
    });
};

// Vérifier que le trajet appartient au chauffeur connecté
const findMyTrip = async (tripId, driverId) => {
  if (!mongoose.isValidObjectId(tripId)) {
    return null;
  }

  return Trip.findOne({
    _id: tripId,
    driver: driverId
  });
};

// GET /api/driver-trips
const getMyTrips = asyncHandler(async (req, res) => {
  const trips = await populateTrip(
    Trip.find({ driver: req.user.id })
  ).sort({ departureTime: -1 });

  res.status(200).json(trips);
});

// GET /api/driver-trips/current
const getMyCurrentTrip = asyncHandler(async (req, res) => {
  const trip = await populateTrip(
    Trip.findOne({
      driver: req.user.id,
      status: { $in: ["in_progress", "delayed"] }
    })
  );

  res.status(200).json(trip);
});

// PATCH /api/driver-trips/:id/start
const startMyTrip = asyncHandler(async (req, res) => {
  const trip = await findMyTrip(req.params.id, req.user.id);

  if (!trip) {
    return res.status(404).json({
      message: "Trajet introuvable ou non affecté à ce chauffeur."
    });
  }

  if (trip.status !== "scheduled") {
    return res.status(400).json({
      message: "Ce trajet ne peut pas être démarré."
    });
  }

  if (new Date(trip.departureTime) > new Date()) {
    return res.status(400).json({
      message: "L'heure prévue de départ n'est pas encore arrivée."
    });
  }

  const activeTrip = await Trip.findOne({
    driver: req.user.id,
    status: { $in: ["in_progress", "delayed"] },
    _id: { $ne: trip._id }
  });

  if (activeTrip) {
    return res.status(409).json({
      message: "Vous avez déjà un trajet en cours."
    });
  }

  trip.status = "in_progress";
  await trip.save();

  const updatedTrip = await populateTrip(
    Trip.findById(trip._id)
  );

  res.status(200).json({
    message: "Trajet démarré avec succès.",
    trip: updatedTrip
  });
});

// PATCH /api/driver-trips/:id/finish
const finishMyTrip = asyncHandler(async (req, res) => {
  const trip = await findMyTrip(req.params.id, req.user.id);

  if (!trip) {
    return res.status(404).json({
      message: "Trajet introuvable."
    });
  }

  if (!["in_progress", "delayed"].includes(trip.status)) {
    return res.status(400).json({
      message: "Ce trajet n'est pas en cours."
    });
  }

  trip.status = "completed";
  trip.actualArrivalTime = new Date();

  await trip.save();

  // Libérer le bus et le chauffeur
  await Bus.findByIdAndUpdate(trip.bus, {
    status: "available"
  });

  await Chauffeur.findByIdAndUpdate(trip.driver, {
    disponibilite: "disponible"
  });

  const updatedTrip = await populateTrip(
    Trip.findById(trip._id)
  );

  res.status(200).json({
    message: "Trajet terminé avec succès.",
    trip: updatedTrip
  });
});

// PATCH /api/driver-trips/:id/delay
const reportDelay = asyncHandler(async (req, res) => {
  const trip = await findMyTrip(req.params.id, req.user.id);

  if (!trip) {
    return res.status(404).json({
      message: "Trajet introuvable."
    });
  }

  if (!["scheduled", "in_progress"].includes(trip.status)) {
    return res.status(400).json({
      message: "Impossible de signaler un retard pour ce trajet."
    });
  }

  trip.status = "delayed";
  await trip.save();

  const updatedTrip = await populateTrip(
    Trip.findById(trip._id)
  );

  res.status(200).json({
    message: "Retard signalé.",
    trip: updatedTrip
  });
});

module.exports = {
  getMyTrips,
  getMyCurrentTrip,
  startMyTrip,
  finishMyTrip,
  reportDelay
};
