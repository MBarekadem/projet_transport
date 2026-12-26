
const Bus = require("../models/Bus");
const Chauffeur = require("../models/Chouffeur");
const asyncHandler = require("../utils/asyncHandler");

// GET : récupérer tous les bus
const getBuses = asyncHandler(async (req, res) => {
  const buses = await Bus.find()
    .populate("assignedDriver", "nom prenom email");

  res.status(200).json(buses);
});

// GET : récupérer un bus par ID
const getBusById = asyncHandler(async (req, res) => {
  const bus = await Bus.findById(req.params.id)
    .populate("assignedDriver", "nom prenom email");

  if (!bus) {
    return res.status(404).json({
      message: "Bus introuvable"
    });
  }

  res.status(200).json(bus);
});

// POST : ajouter un bus
const createBus = asyncHandler(async (req, res) => {
  const {
    registrationNumber,
    label,
    capacity,
    photos,
    status,
    assignedDriver
  } = req.body;

  // Vérifier le numéro d'immatriculation
  const existingBus = await Bus.findOne({ registrationNumber });

  if (existingBus) {
    return res.status(409).json({
      message: "Ce numéro d'immatriculation existe déjà"
    });
  }

  // Vérifier le chauffeur sélectionné
  if (assignedDriver) {
    const chauffeur = await Chauffeur.findById(assignedDriver);

    if (!chauffeur) {
      return res.status(404).json({
        message: "Chauffeur introuvable"
      });
    }
  }

  const bus = await Bus.create({
    registrationNumber,
    label,
    capacity,
    photos: photos || [],
    status,
    assignedDriver: assignedDriver || null
  });

  const populatedBus = await Bus.findById(bus._id)
    .populate("assignedDriver", "nom prenom email");

  res.status(201).json({
    message: "Bus ajouté avec succès",
    bus: populatedBus
  });
});

// PUT : modifier un bus
const updateBus = asyncHandler(async (req, res) => {
  const {
    registrationNumber,
    label,
    capacity,
    photos,
    status,
    assignedDriver
  } = req.body;

  const bus = await Bus.findById(req.params.id);

  if (!bus) {
    return res.status(404).json({
      message: "Bus introuvable"
    });
  }

  // Vérifier l'unicité du numéro d'immatriculation
  if (registrationNumber) {
    const existingBus = await Bus.findOne({
      registrationNumber,
      _id: { $ne: req.params.id }
    });

    if (existingBus) {
      return res.status(409).json({
        message: "Ce numéro d'immatriculation est déjà utilisé"
      });
    }

    bus.registrationNumber = registrationNumber;
  }

  // Vérifier le chauffeur
  if (assignedDriver !== undefined) {
    if (assignedDriver) {
      const chauffeur = await Chauffeur.findById(assignedDriver);

      if (!chauffeur) {
        return res.status(404).json({
          message: "Chauffeur introuvable"
        });
      }
    }

    bus.assignedDriver = assignedDriver || null;
  }

  // Mettre à jour les autres informations
  if (label !== undefined) bus.label = label;
  if (capacity !== undefined) bus.capacity = capacity;
  if (photos !== undefined) bus.photos = photos;
  if (status !== undefined) bus.status = status;

  await bus.save();

  const updatedBus = await Bus.findById(bus._id)
    .populate("assignedDriver", "nom prenom email");

  res.status(200).json({
    message: "Bus modifié avec succès",
    bus: updatedBus
  });
});

// DELETE : supprimer un bus
const deleteBus = asyncHandler(async (req, res) => {
  const bus = await Bus.findById(req.params.id);

  if (!bus) {
    return res.status(404).json({
      message: "Bus introuvable"
    });
  }

  await Bus.findByIdAndDelete(req.params.id);

  res.status(200).json({
    message: "Bus supprimé avec succès",
    id: req.params.id
  });
});

module.exports = {
  getBuses,
  getBusById,
  createBus,
  updateBus,
  deleteBus
};
