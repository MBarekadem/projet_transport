
const BusStop = require("../models/BusStop");
const BusLine = require("../models/BusLine");
const asyncHandler = require("../utils/asyncHandler");

// GET : récupérer tous les arrêts
const getBusStops = asyncHandler(async (req, res) => {
  const stops = await BusStop.find().sort({ name: 1 });

  res.status(200).json(stops);
});

// GET : récupérer un arrêt par ID
const getBusStopById = asyncHandler(async (req, res) => {
  const stop = await BusStop.findById(req.params.id);

  if (!stop) {
    return res.status(404).json({
      message: "Arrêt de bus introuvable"
    });
  }

  res.status(200).json(stop);
});

// POST : créer un arrêt
const createBusStop = asyncHandler(async (req, res) => {
  const { name, address, location } = req.body;

  if (!name || !name.trim()) {
    return res.status(400).json({
      message: "Le nom de l'arrêt est obligatoire."
    });
  }

  if (
    !location ||
    !Number.isFinite(Number(location.latitude)) ||
    !Number.isFinite(Number(location.longitude)) ||
    Number(location.latitude) < -90 ||
    Number(location.latitude) > 90 ||
    Number(location.longitude) < -180 ||
    Number(location.longitude) > 180
  ) {
    return res.status(400).json({
      message: "Les coordonnées géographiques sont invalides."
    });
  }

  const existingStop = await BusStop.findOne({
    name: { $regex: `^${name.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, $options: "i" }
  });

  if (existingStop) {
    return res.status(409).json({
      message: "Cet arrêt de bus existe déjà."
    });
  }

  const busStop = await BusStop.create({
    name: name.trim(),
    address: address?.trim() || "",
    location: {
      latitude: Number(location.latitude),
      longitude: Number(location.longitude)
    }
  });

  res.status(201).json(busStop);
});

// PUT : modifier un arrêt
const updateBusStop = asyncHandler(async (req, res) => {
  const { name, address, location } = req.body;

  const busStop = await BusStop.findById(req.params.id);

  if (!busStop) {
    return res.status(404).json({
      message: "Arrêt de bus introuvable."
    });
  }

  if (name !== undefined) {
    if (!name.trim()) {
      return res.status(400).json({
        message: "Le nom de l'arrêt ne peut pas être vide."
      });
    }

    const existingStop = await BusStop.findOne({
      _id: { $ne: busStop._id },
      name: { $regex: `^${name.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, $options: "i" }
    });

    if (existingStop) {
      return res.status(409).json({
        message: "Un autre arrêt porte déjà ce nom."
      });
    }

    busStop.name = name.trim();
  }

  if (address !== undefined) {
    busStop.address = address.trim();
  }

  if (location !== undefined) {
    const latitude = Number(location.latitude);
    const longitude = Number(location.longitude);

    if (
      !Number.isFinite(latitude) ||
      !Number.isFinite(longitude) ||
      latitude < -90 ||
      latitude > 90 ||
      longitude < -180 ||
      longitude > 180
    ) {
      return res.status(400).json({
        message: "Les coordonnées géographiques sont invalides."
      });
    }

    busStop.location = { latitude, longitude };
  }

  await busStop.save();

  res.status(200).json(busStop);
});

// DELETE : supprimer un arrêt
const deleteBusStop = asyncHandler(async (req, res) => {
  const busStop = await BusStop.findById(req.params.id);

  if (!busStop) {
    return res.status(404).json({
      message: "Arrêt de bus introuvable."
    });
  }

  const usedByLine = await BusLine.findOne({
    stops: busStop._id
  });

  if (usedByLine) {
    return res.status(409).json({
      message: "Impossible de supprimer cet arrêt : il est utilisé par une ligne de bus."
    });
  }

  await BusStop.findByIdAndDelete(busStop._id);

  res.status(200).json({
    message: "Arrêt de bus supprimé avec succès."
  });
});

module.exports = {
  getBusStops,
  getBusStopById,
  createBusStop,
  updateBusStop,
  deleteBusStop
};
