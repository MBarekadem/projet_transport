
const BusLine = require("../models/BusLine");
const BusStop = require("../models/BusStop");
const Trip = require("../models/Trip");
const asyncHandler = require("../utils/asyncHandler");

// GET : récupérer toutes les lignes avec leurs arrêts
const getBusLines = asyncHandler(async (req, res) => {
  const lines = await BusLine.find()
    .populate("stops")
    .sort({ createdAt: -1 });

  res.status(200).json(lines);
});

// GET : récupérer une ligne
const getBusLineById = asyncHandler(async (req, res) => {
  const line = await BusLine.findById(req.params.id)
    .populate("stops");

  if (!line) {
    return res.status(404).json({
      message: "Ligne de bus introuvable."
    });
  }

  res.status(200).json(line);
});

// POST : créer une ligne
const createBusLine = asyncHandler(async (req, res) => {
  const { code, name, stops } = req.body;

  if (!code?.trim() || !name?.trim()) {
    return res.status(400).json({
      message: "Le code et le nom de la ligne sont obligatoires."
    });
  }

  if (!Array.isArray(stops) || stops.length < 2) {
    return res.status(400).json({
      message: "Une ligne doit contenir au moins deux arrêts."
    });
  }

  // Vérifier les doublons d'arrêts
  const uniqueStops = [...new Set(stops.map(String))];

  if (uniqueStops.length !== stops.length) {
    return res.status(400).json({
      message: "Un même arrêt ne peut pas être ajouté plusieurs fois à cette ligne."
    });
  }

  // Vérifier l'existence des arrêts
  const existingStops = await BusStop.find({
    _id: { $in: stops }
  });

  if (existingStops.length !== stops.length) {
    return res.status(400).json({
      message: "Un ou plusieurs arrêts sont introuvables."
    });
  }

  // Vérifier l'unicité du code
  const existingLine = await BusLine.findOne({
    code: code.trim().toUpperCase()
  });

  if (existingLine) {
    return res.status(409).json({
      message: "Ce code de ligne existe déjà."
    });
  }

  // L'ordre des arrêts envoyé par le frontend est conservé
  const firstStop = await BusStop.findById(stops[0]);
  const lastStop = await BusStop.findById(stops[stops.length - 1]);

  const busLine = await BusLine.create({
    code: code.trim().toUpperCase(),
    name: name.trim(),
    origin: firstStop.name,
    destination: lastStop.name,
    stops,
    isActive: true
  });

  await busLine.populate("stops");

  res.status(201).json(busLine);
});

// PUT : modifier une ligne
const updateBusLine = asyncHandler(async (req, res) => {
  const { code, name, stops, isActive } = req.body;

  const busLine = await BusLine.findById(req.params.id);

  if (!busLine) {
    return res.status(404).json({
      message: "Ligne de bus introuvable."
    });
  }

  if (code !== undefined) {
    const normalizedCode = code.trim().toUpperCase();

    if (!normalizedCode) {
      return res.status(400).json({
        message: "Le code de la ligne est obligatoire."
      });
    }

    const duplicate = await BusLine.findOne({
      code: normalizedCode,
      _id: { $ne: busLine._id }
    });

    if (duplicate) {
      return res.status(409).json({
        message: "Ce code de ligne est déjà utilisé."
      });
    }

    busLine.code = normalizedCode;
  }

  if (name !== undefined) {
    if (!name.trim()) {
      return res.status(400).json({
        message: "Le nom de la ligne est obligatoire."
      });
    }

    busLine.name = name.trim();
  }

  if (stops !== undefined) {
    if (!Array.isArray(stops) || stops.length < 2) {
      return res.status(400).json({
        message: "Une ligne doit contenir au moins deux arrêts."
      });
    }

    const uniqueStops = [...new Set(stops.map(String))];

    if (uniqueStops.length !== stops.length) {
      return res.status(400).json({
        message: "La liste contient des arrêts en double."
      });
    }

    const existingStops = await BusStop.find({
      _id: { $in: stops }
    });

    if (existingStops.length !== stops.length) {
      return res.status(400).json({
        message: "Un ou plusieurs arrêts sont introuvables."
      });
    }

    const firstStop = await BusStop.findById(stops[0]);
    const lastStop = await BusStop.findById(stops[stops.length - 1]);

    busLine.stops = stops;
    busLine.origin = firstStop.name;
    busLine.destination = lastStop.name;
  }

  if (isActive !== undefined) {
    busLine.isActive = isActive;
  }

  await busLine.save();
  await busLine.populate("stops");

  res.status(200).json(busLine);
});

// DELETE : supprimer une ligne
const deleteBusLine = asyncHandler(async (req, res) => {
  const busLine = await BusLine.findById(req.params.id);

  if (!busLine) {
    return res.status(404).json({
      message: "Ligne de bus introuvable."
    });
  }

  // Une ligne utilisée par un trajet ne doit pas être supprimée
  const usedByTrip = await Trip.findOne({
    line: busLine._id
  });

  if (usedByTrip) {
    return res.status(409).json({
      message: "Cette ligne est utilisée par un trajet. Désactivez-la plutôt que de la supprimer."
    });
  }

  await BusLine.findByIdAndDelete(busLine._id);

  res.status(200).json({
    message: "Ligne de bus supprimée avec succès."
  });
});

module.exports = {
  getBusLines,
  getBusLineById,
  createBusLine,
  updateBusLine,
  deleteBusLine
};
