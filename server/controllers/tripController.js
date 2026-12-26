
const mongoose = require("mongoose");

const Trip = require("../models/Trip");
const Bus = require("../models/Bus");
const Chauffeur = require("../models/Chouffeur");
const BusLine = require("../models/BusLine");

const asyncHandler = require("../utils/asyncHandler");

const ACTIVE_STATUSES = [
  "scheduled",
  "in_progress",
  "delayed"
];

// Vérifier les identifiants MongoDB
const validId = (id) => mongoose.isValidObjectId(id);

// Récupérer un trajet avec ses relations
const populateTrip = (query) => {
  return query
    .populate("bus", "registrationNumber label status")
    .populate("driver", "nom prenom email telephone disponibilite")
    .populate({
      path: "line",
      select: "code name origin destination isActive stops",
      populate: {
        path: "stops"
      }
    });
};

// Vérifier les affectations existantes
const checkAvailability = async ({
  busId,
  driverId,
  excludeTripId = null
}) => {
  const bus = await Bus.findById(busId);

  if (!bus) {
    return {
      error: "Bus introuvable."
    };
  }

  if (bus.status !== "available") {
    return {
      error: "Ce bus n'est pas disponible."
    };
  }

  const driver = await Chauffeur.findById(driverId);

  if (!driver) {
    return {
      error: "Chauffeur introuvable."
    };
  }

  if (driver.disponibilite !== "disponible") {
    return {
      error: "Ce chauffeur n'est pas disponible."
    };
  }

  const conflictFilter = {
    status: { $in: ACTIVE_STATUSES },
    $or: [
      { bus: busId },
      { driver: driverId }
    ]
  };

  if (excludeTripId) {
    conflictFilter._id = { $ne: excludeTripId };
  }

  const existingTrip = await Trip.findOne(conflictFilter);

  if (existingTrip) {
    if (String(existingTrip.bus) === String(busId)) {
      return {
        error: "Ce bus est déjà affecté à un autre trajet actif."
      };
    }

    return {
      error: "Ce chauffeur est déjà affecté à un autre trajet actif."
    };
  }

  return {
    bus,
    driver
  };
};

// --------------------------------------------------
// GET : récupérer tous les trajets
// --------------------------------------------------

const getTrips = asyncHandler(async (req, res) => {
  const trips = await populateTrip(
    Trip.find()
  ).sort({ departureTime: -1 });

  res.status(200).json(trips);
});

// --------------------------------------------------
// GET : récupérer un trajet par ID
// --------------------------------------------------

const getTripById = asyncHandler(async (req, res) => {
  if (!validId(req.params.id)) {
    return res.status(400).json({
      message: "Identifiant du trajet invalide."
    });
  }

  const trip = await populateTrip(
    Trip.findById(req.params.id)
  );

  if (!trip) {
    return res.status(404).json({
      message: "Trajet introuvable."
    });
  }

  res.status(200).json(trip);
});

// --------------------------------------------------
// POST : créer un trajet
// --------------------------------------------------

const createTrip = asyncHandler(async (req, res) => {
  const {
    bus,
    driver,
    line,
    departureTime,
    expectedArrivalTime
  } = req.body;

  // Vérifier les champs obligatoires
  if (!bus || !driver || !line || !departureTime) {
    return res.status(400).json({
      message: "Le bus, le chauffeur, la ligne et l'heure de départ sont obligatoires."
    });
  }

  // Vérifier les ObjectId
  if (![bus, driver, line].every(validId)) {
    return res.status(400).json({
      message: "Un ou plusieurs identifiants sont invalides."
    });
  }

  const departure = new Date(departureTime);

  if (Number.isNaN(departure.getTime())) {
    return res.status(400).json({
      message: "Date de départ invalide."
    });
  }

  let arrival = null;

  if (expectedArrivalTime) {
    arrival = new Date(expectedArrivalTime);

    if (
      Number.isNaN(arrival.getTime()) ||
      arrival <= departure
    ) {
      return res.status(400).json({
        message: "L'heure d'arrivée doit être valide et postérieure au départ."
      });
    }
  }

  // Vérifier la ligne
  const busLine = await BusLine.findById(line);

  if (!busLine) {
    return res.status(404).json({
      message: "Ligne de bus introuvable."
    });
  }

  if (!busLine.isActive) {
    return res.status(400).json({
      message: "Cette ligne est désactivée."
    });
  }

  if (busLine.stops.length < 2) {
    return res.status(400).json({
      message: "Cette ligne ne possède pas suffisamment d'arrêts."
    });
  }

  // Vérifier bus et chauffeur
  const availability = await checkAvailability({
    busId: bus,
    driverId: driver
  });

  if (availability.error) {
    return res.status(409).json({
      message: availability.error
    });
  }

  // Créer le trajet
  const trip = await Trip.create({
    bus,
    driver,
    line,
    departureTime: departure,
    expectedArrivalTime: arrival,
    status: "scheduled"
  });

  const populatedTrip = await populateTrip(
    Trip.findById(trip._id)
  );

  res.status(201).json(populatedTrip);
});

// --------------------------------------------------
// PUT : modifier un trajet
// --------------------------------------------------

const updateTrip = asyncHandler(async (req, res) => {
  if (!validId(req.params.id)) {
    return res.status(400).json({
      message: "Identifiant du trajet invalide."
    });
  }

  const trip = await Trip.findById(req.params.id);

  if (!trip) {
    return res.status(404).json({
      message: "Trajet introuvable."
    });
  }

  const {
    bus,
    driver,
    line,
    departureTime,
    expectedArrivalTime,
    actualArrivalTime,
    status
  } = req.body;

  const newBus = bus !== undefined ? bus : trip.bus;
  const newDriver = driver !== undefined ? driver : trip.driver;
  const newLine = line !== undefined ? line : trip.line;

  if (![newBus, newDriver, newLine].every(validId)) {
    return res.status(400).json({
      message: "Un ou plusieurs identifiants sont invalides."
    });
  }

  // Vérifier la ligne
  const busLine = await BusLine.findById(newLine);

  if (!busLine) {
    return res.status(404).json({
      message: "Ligne introuvable."
    });
  }

  if (!busLine.isActive) {
    return res.status(400).json({
      message: "Cette ligne est désactivée."
    });
  }

  // Vérifier les dates
  const newDeparture = departureTime !== undefined
    ? new Date(departureTime)
    : trip.departureTime;

  const newArrival = expectedArrivalTime !== undefined
    ? (expectedArrivalTime ? new Date(expectedArrivalTime) : null)
    : trip.expectedArrivalTime;

  if (
    Number.isNaN(newDeparture.getTime()) ||
    (
      newArrival &&
      (
        Number.isNaN(newArrival.getTime()) ||
        newArrival <= newDeparture
      )
    )
  ) {
    return res.status(400).json({
      message: "Les dates du trajet sont invalides."
    });
  }

  // Vérifier les ressources uniquement si elles changent
  const resourcesChanged =
    String(newBus) !== String(trip.bus) ||
    String(newDriver) !== String(trip.driver);

  if (resourcesChanged) {
    const availability = await checkAvailability({
      busId: newBus,
      driverId: newDriver,
      excludeTripId: trip._id
    });

    if (availability.error) {
      return res.status(409).json({
        message: availability.error
      });
    }
  }

  // Modifier les informations
  trip.bus = newBus;
  trip.driver = newDriver;
  trip.line = newLine;
  trip.departureTime = newDeparture;
  trip.expectedArrivalTime = newArrival;

  if (actualArrivalTime !== undefined) {
    const actual = actualArrivalTime
      ? new Date(actualArrivalTime)
      : null;

    if (actual && Number.isNaN(actual.getTime())) {
      return res.status(400).json({
        message: "Date d'arrivée réelle invalide."
      });
    }

    trip.actualArrivalTime = actual;
  }

  if (status !== undefined) {
    const allowedStatuses = [
      "scheduled",
      "in_progress",
      "completed",
      "cancelled",
      "delayed"
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        message: "Statut du trajet invalide."
      });
    }

    if (
      ["completed", "cancelled"].includes(trip.status) &&
      status !== trip.status
    ) {
      return res.status(400).json({
        message: "Un trajet terminé ou annulé ne peut pas être réactivé."
      });
    }

    trip.status = status;
  }

  await trip.save();

  const updatedTrip = await populateTrip(
    Trip.findById(trip._id)
  );

  res.status(200).json(updatedTrip);
});

// --------------------------------------------------
// DELETE : supprimer un trajet
// --------------------------------------------------

const deleteTrip = asyncHandler(async (req, res) => {
  if (!validId(req.params.id)) {
    return res.status(400).json({
      message: "Identifiant du trajet invalide."
    });
  }

  const trip = await Trip.findById(req.params.id);

  if (!trip) {
    return res.status(404).json({
      message: "Trajet introuvable."
    });
  }

  if (
    trip.status === "in_progress" ||
    trip.status === "completed"
  ) {
    return res.status(409).json({
      message: "Impossible de supprimer un trajet en cours ou terminé."
    });
  }

  await Trip.findByIdAndDelete(trip._id);

  res.status(200).json({
    message: "Trajet supprimé avec succès."
  });
});

module.exports = {
  getTrips,
  getTripById,
  createTrip,
  updateTrip,
  deleteTrip
};
