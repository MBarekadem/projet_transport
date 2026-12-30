
const mongoose = require("mongoose");

const Chouffeur = require("../models/Chouffeur");
const Trip = require("../models/Trip");
const Bus = require("../models/Bus");
const DelayReport = require("../models/DelayReport");
const IncidentReport = require("../models/IncidentReport");

const asyncHandler = require("../utils/asyncHandler");

// =============================================
// PROFIL DU CHAUFFEUR CONNECTÉ
// GET /api/driver/me
// =============================================
exports.getMyProfile = asyncHandler(async (req, res) => {
  const chauffeur = await Chouffeur.findById(req.user.id)
    .select("-password");

  if (!chauffeur) {
    return res.status(404).json({
      success: false,
      message: "Chauffeur introuvable."
    });
  }

  res.status(200).json({
    success: true,
    chauffeur
  });
});


// =============================================
// MODIFIER LE PROFIL DU CHAUFFEUR
// PATCH /api/driver/me
// =============================================
exports.updateMyProfile = asyncHandler(async (req, res) => {
  const { nom, prenom, telephone, photo } = req.body;

  const updates = {};

  if (nom !== undefined) updates.nom = nom;
  if (prenom !== undefined) updates.prenom = prenom;
  if (telephone !== undefined) updates.telephone = telephone;
  if (photo !== undefined) updates.photo = photo;

  if (Object.keys(updates).length === 0) {
    return res.status(400).json({
      success: false,
      message: "Aucune information à modifier."
    });
  }

  const chauffeur = await Chouffeur.findByIdAndUpdate(
    req.user.id,
    { $set: updates },
    {
      new: true,
      runValidators: true
    }
  ).select("-password");

  if (!chauffeur) {
    return res.status(404).json({
      success: false,
      message: "Chauffeur introuvable."
    });
  }

  res.status(200).json({
    success: true,
    message: "Profil modifié avec succès.",
    chauffeur
  });
});


// =============================================
// RÉCUPÉRER LES LIGNES DU CHAUFFEUR
// GET /api/driver/lines
// =============================================
exports.getMyLines = asyncHandler(async (req, res) => {
  const trips = await Trip.find({
    driver: req.user.id
  })
    .populate("line")
    .sort({ departureTime: -1 });

  // Éviter les doublons de lignes.
  const linesMap = new Map();

  trips.forEach((trip) => {
    if (trip.line) {
      linesMap.set(
        trip.line._id.toString(),
        trip.line
      );
    }
  });

  const lines = Array.from(linesMap.values());

  res.status(200).json({
    success: true,
    count: lines.length,
    lines
  });
});


// =============================================
// RÉCUPÉRER TOUS LES TRAJETS DU CHAUFFEUR
// GET /api/driver/trips
// =============================================
exports.getMyTrips = asyncHandler(async (req, res) => {
  const trips = await Trip.find({
    driver: req.user.id
  })
    .populate("bus")
    .populate({
      path: "line",
      populate: {
        path: "stops"
      }
    })
    .populate("completedStops")
    .sort({ departureTime: -1 });

  res.status(200).json({
    success: true,
    count: trips.length,
    trips
  });
});


// =============================================
// RÉCUPÉRER LE BUS AFFECTÉ AU CHAUFFEUR
// GET /api/driver/bus
// =============================================
exports.getMyBus = asyncHandler(async (req, res) => {
  const bus = await Bus.findOne({
    assignedDriver: req.user.id
  }).populate(
    "assignedDriver",
    "nom prenom email telephone"
  );

  if (!bus) {
    return res.status(404).json({
      success: false,
      message: "Aucun bus n'est affecté à ce chauffeur."
    });
  }

  res.status(200).json({
    success: true,
    bus
  });
});


// =============================================
// TRAJET ACTUEL ET PROCHAIN TRAJET
// GET /api/driver/trips/current
// =============================================
exports.getMyCurrentTrips = asyncHandler(async (req, res) => {
  const driverId = req.user.id;

  const populateTrip = (query) => query
    .populate("bus")
    .populate({
      path: "line",
      populate: {
        path: "stops"
      }
    })
    .populate("completedStops");

  const currentTrip = await populateTrip(
    Trip.findOne({
      driver: driverId,
      status: { $in: ["in_progress", "delayed"] }
    }).sort({ actualDepartureTime: -1 })
  );

  // On ne filtre pas uniquement par date :
  // un trajet programmé peut avoir une heure de départ dépassée
  // sans que son statut ait encore changé.
  const nextTrip = await populateTrip(
    Trip.findOne({
      driver: driverId,
      status: "scheduled"
    }).sort({ departureTime: 1 })
  );

  res.status(200).json({
    success: true,
    currentTrip,
    nextTrip
  });
});


// =============================================
// DÉMARRER UN TRAJET
// PATCH /api/driver/trips/:id/start
// =============================================
exports.startMyTrip = asyncHandler(async (req, res) => {
  const driverId = req.user.id;
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({
      success: false,
      message: "Identifiant du trajet invalide."
    });
  }

  const trip = await Trip.findOne({
    _id: id,
    driver: driverId
  });

  if (!trip) {
    return res.status(404).json({
      success: false,
      message: "Trajet introuvable."
    });
  }

  if (trip.status !== "scheduled") {
    return res.status(400).json({
      success: false,
      message: "Ce trajet ne peut pas être démarré."
    });
  }

  const anotherTrip = await Trip.findOne({
    driver: driverId,
    _id: { $ne: id },
    status: { $in: ["in_progress", "delayed"] }
  });

  if (anotherTrip) {
    return res.status(409).json({
      success: false,
      message: "Vous avez déjà un trajet en cours."
    });
  }

  trip.status = "in_progress";
  trip.actualDepartureTime = new Date();

  await trip.save();

  res.status(200).json({
    success: true,
    message: "Trajet démarré avec succès.",
    trip
  });
});


// =============================================
// TERMINER UN TRAJET
// PATCH /api/driver/trips/:id/finish
// =============================================
exports.finishMyTrip = asyncHandler(async (req, res) => {
  const driverId = req.user.id;
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({
      success: false,
      message: "Identifiant du trajet invalide."
    });
  }

  const trip = await Trip.findOne({
    _id: id,
    driver: driverId
  });

  if (!trip) {
    return res.status(404).json({
      success: false,
      message: "Trajet introuvable."
    });
  }

  if (!["in_progress", "delayed"].includes(trip.status)) {
    return res.status(400).json({
      success: false,
      message: "Ce trajet n'est pas en cours."
    });
  }

  trip.status = "completed";
  trip.actualArrivalTime = new Date();

  await trip.save();

  res.status(200).json({
    success: true,
    message: "Trajet terminé avec succès.",
    trip
  });
});


// =============================================
// VALIDER UN ARRÊT
// PATCH /api/driver/trips/:id/stops/:stopId/complete
// =============================================
exports.completeMyStop = asyncHandler(async (req, res) => {
  const driverId = req.user.id;
  const { id, stopId } = req.params;

  if (
    !mongoose.Types.ObjectId.isValid(id) ||
    !mongoose.Types.ObjectId.isValid(stopId)
  ) {
    return res.status(400).json({
      success: false,
      message: "Identifiant invalide."
    });
  }

  const trip = await Trip.findOne({
    _id: id,
    driver: driverId
  }).populate({
    path: "line",
    populate: {
      path: "stops"
    }
  });

  if (!trip) {
    return res.status(404).json({
      success: false,
      message: "Trajet introuvable."
    });
  }

  if (!["in_progress", "delayed"].includes(trip.status)) {
    return res.status(400).json({
      success: false,
      message: "Le trajet n'est pas en cours."
    });
  }

  const stops = trip.line?.stops || [];

  const stopExists = stops.some(
    stop => stop._id.toString() === stopId
  );

  if (!stopExists) {
    return res.status(400).json({
      success: false,
      message: "Cet arrêt n'appartient pas à la ligne du trajet."
    });
  }

  const alreadyCompleted = trip.completedStops.some(
    stop => stop.toString() === stopId
  );

  if (alreadyCompleted) {
    return res.status(400).json({
      success: false,
      message: "Cet arrêt est déjà validé."
    });
  }

  // Respecter l'ordre des arrêts de la ligne.
  const nextStop = stops.find(stop =>
    !trip.completedStops.some(
      completed =>
        completed.toString() === stop._id.toString()
    )
  );

  if (!nextStop || nextStop._id.toString() !== stopId) {
    return res.status(400).json({
      success: false,
      message: "Vous devez valider le prochain arrêt dans l'ordre."
    });
  }

  trip.completedStops.push(stopId);

  await trip.save();

  res.status(200).json({
    success: true,
    message: "Arrêt validé avec succès.",
    completedStops: trip.completedStops
  });
});


// =============================================
// SIGNALER UN RETARD
// POST /api/driver/trips/:id/delay
// =============================================
exports.reportMyDelay = asyncHandler(async (req, res) => {
  const driverId = req.user.id;
  const { id } = req.params;

  const { reason, description, delayMinutes } = req.body;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({
      success: false,
      message: "Identifiant du trajet invalide."
    });
  }

  if (!reason || !reason.trim()) {
    return res.status(400).json({
      success: false,
      message: "Veuillez préciser la raison du retard."
    });
  }

  const trip = await Trip.findOne({
    _id: id,
    driver: driverId
  });

  if (!trip) {
    return res.status(404).json({
      success: false,
      message: "Trajet introuvable."
    });
  }

  if (!["in_progress", "delayed"].includes(trip.status)) {
    return res.status(400).json({
      success: false,
      message: "Vous devez avoir un trajet en cours."
    });
  }

  const report = await DelayReport.create({
    trip: trip._id,
    driver: driverId,
    reason,
    description: description || "",
    delayMinutes: delayMinutes || null
  });

  trip.status = "delayed";
  await trip.save();

  res.status(201).json({
    success: true,
    message: "Retard signalé à l'administration.",
    report,
    trip
  });
});


// =============================================
// SIGNALER UN INCIDENT
// POST /api/driver/trips/:id/incident
// =============================================
exports.reportMyIncident = asyncHandler(async (req, res) => {
  const driverId = req.user.id;
  const { id } = req.params;

  const { type, description, severity } = req.body;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({
      success: false,
      message: "Identifiant du trajet invalide."
    });
  }

  if (!description || !description.trim()) {
    return res.status(400).json({
      success: false,
      message: "Veuillez décrire l'incident."
    });
  }

  const trip = await Trip.findOne({
    _id: id,
    driver: driverId
  });

  if (!trip) {
    return res.status(404).json({
      success: false,
      message: "Trajet introuvable."
    });
  }

  if (!["in_progress", "delayed"].includes(trip.status)) {
    return res.status(400).json({
      success: false,
      message: "Vous devez avoir un trajet en cours."
    });
  }

  const incident = await IncidentReport.create({
    trip: trip._id,
    driver: driverId,
    type: type || "other",
    description,
    severity: severity || "medium"
  });

  res.status(201).json({
    success: true,
    message: "Incident signalé à l'administration.",
    incident
  });
});


// =============================================
// ACTUALISER LA POSITION GPS DU BUS
// PATCH /api/driver/location
// =============================================
exports.updateMyLocation = asyncHandler(async (req, res) => {
  const driverId = req.user.id;
  const { latitude, longitude } = req.body;

  if (
    typeof latitude !== "number" ||
    typeof longitude !== "number" ||
    latitude < -90 ||
    latitude > 90 ||
    longitude < -180 ||
    longitude > 180
  ) {
    return res.status(400).json({
      success: false,
      message: "Coordonnées GPS invalides."
    });
  }

  const bus = await Bus.findOne({
    assignedDriver: driverId
  });

  if (!bus) {
    return res.status(404).json({
      success: false,
      message: "Aucun bus n'est affecté à ce chauffeur."
    });
  }

  bus.currentLocation = {
    latitude,
    longitude,
    updatedAt: new Date()
  };

  await bus.save();

  res.status(200).json({
    success: true,
    message: "Position GPS actualisée.",
    currentLocation: bus.currentLocation
  });
});
