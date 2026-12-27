
const mongoose = require("mongoose");

const Schedule = require("../models/Schedule");
const BusLine = require("../models/BusLine");
const BusStop = require("../models/BusStop");

const TIME_REGEX = /^([01]\d|2[0-3]):([0-5]\d)$/;

const populateSchedule = (query) => {
  return query
    .populate({
      path: "line",
      select: "code name origin destination stops isActive",
      populate: {
        path: "stops",
        select: "name address location"
      }
    })
    .populate({
      path: "departures.stopTimes.stop",
      select: "name address location"
    });
};

const timeToMinutes = (time) => {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
};

// Vérifier les données d'un planning
const validateScheduleData = async ({
  lineId,
  direction,
  daysOfWeek,
  departures
}) => {
  if (!mongoose.isValidObjectId(lineId)) {
    return "Identifiant de ligne invalide.";
  }

  if (!["aller", "retour"].includes(direction)) {
    return "La direction doit être aller ou retour.";
  }

  if (
    !Array.isArray(daysOfWeek) ||
    daysOfWeek.length === 0 ||
    daysOfWeek.some(
      (day) => !Number.isInteger(day) || day < 0 || day > 6
    )
  ) {
    return "Les jours de circulation sont invalides.";
  }

  if (new Set(daysOfWeek).size !== daysOfWeek.length) {
    return "Les jours de circulation ne doivent pas être répétés.";
  }

  if (!Array.isArray(departures) || departures.length === 0) {
    return "Ajoutez au moins un départ.";
  }

  const line = await BusLine.findById(lineId).populate("stops");

  if (!line) {
    return "Ligne introuvable.";
  }

  if (!line.isActive) {
    return "Cette ligne est désactivée.";
  }

  if (!Array.isArray(line.stops) || line.stops.length < 2) {
    return "La ligne doit contenir au moins deux arrêts.";
  }

  const expectedStops = line.stops.map((stop) =>
    String(stop._id)
  );

  // Pour le retour, on inverse l'ordre des arrêts.
  if (direction === "retour") {
    expectedStops.reverse();
  }

  let previousDeparture = -1;

  for (let i = 0; i < departures.length; i++) {
    const departure = departures[i];

    if (
      !Array.isArray(departure.stopTimes) ||
      departure.stopTimes.length !== expectedStops.length
    ) {
      return `Le départ ${i + 1} doit contenir tous les arrêts de la ligne.`;
    }

    const receivedStops = [];

    for (let j = 0; j < departure.stopTimes.length; j++) {
      const stopTime = departure.stopTimes[j];

      if (!mongoose.isValidObjectId(stopTime.stop)) {
        return `Identifiant d'arrêt invalide au départ ${i + 1}.`;
      }

      receivedStops.push(String(stopTime.stop));

      const arrival = stopTime.arrivalTime;
      const departureTime = stopTime.departureTime;

      if (arrival && !TIME_REGEX.test(arrival)) {
        return `Heure d'arrivée invalide au départ ${i + 1}.`;
      }

      if (departureTime && !TIME_REGEX.test(departureTime)) {
        return `Heure de départ invalide au départ ${i + 1}.`;
      }

      if (!arrival && !departureTime) {
        return `L'arrêt ${j + 1} doit avoir une heure de passage.`;
      }

      // Premier arrêt : heure de départ obligatoire.
      if (j === 0 && !departureTime) {
        return "Le premier arrêt doit avoir une heure de départ.";
      }

      // Dernier arrêt : heure d'arrivée obligatoire.
      if (
        j === departure.stopTimes.length - 1 &&
        !arrival
      ) {
        return "Le dernier arrêt doit avoir une heure d'arrivée.";
      }

      // Les arrêts intermédiaires doivent avoir les deux heures.
      if (
        j > 0 &&
        j < departure.stopTimes.length - 1 &&
        (!arrival || !departureTime)
      ) {
        return `L'arrêt intermédiaire ${j + 1} doit avoir une heure d'arrivée et de départ.`;
      }

      if (
        arrival &&
        departureTime &&
        timeToMinutes(arrival) > timeToMinutes(departureTime)
      ) {
        return `L'heure de départ ne peut pas précéder l'arrivée à l'arrêt ${j + 1}.`;
      }

      // Vérifier la progression des heures entre les arrêts.
      if (j > 0) {
        const previousStop = departure.stopTimes[j - 1];
        const previousTime =
          previousStop.departureTime || previousStop.arrivalTime;

        const currentTime = arrival || departureTime;

        if (
          timeToMinutes(currentTime) <
          timeToMinutes(previousTime)
        ) {
          return "Les heures doivent respecter l'ordre des arrêts.";
        }
      }
    }

    // Vérifier que les arrêts suivent le parcours de la ligne.
    if (
      receivedStops.some(
        (stopId, index) => stopId !== expectedStops[index]
      )
    ) {
      return direction === "aller"
        ? "Les arrêts doivent suivre l'ordre de la ligne."
        : "Pour le retour, les arrêts doivent suivre l'ordre inverse de la ligne.";
    }

    const firstDeparture = timeToMinutes(
      departure.stopTimes[0].departureTime
    );

    if (firstDeparture <= previousDeparture) {
      return "Les départs doivent être classés par heure croissante et ne pas être répétés.";
    }

    previousDeparture = firstDeparture;
  }

  return null;
};

// GET /api/schedules
const getSchedules = async (req, res) => {
  try {
    const schedules = await populateSchedule(
      Schedule.find()
    ).sort({ createdAt: -1 });

    return res.status(200).json({
      count: schedules.length,
      schedules
    });
  } catch (error) {
    return res.status(500).json({
      message: "Erreur lors de la récupération des plannings.",
      error: error.message
    });
  }
};

// GET /api/schedules/:id
const getScheduleById = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: "Identifiant de planning invalide."
      });
    }

    const schedule = await populateSchedule(
      Schedule.findById(req.params.id)
    );

    if (!schedule) {
      return res.status(404).json({
        message: "Planning introuvable."
      });
    }

    return res.status(200).json({ schedule });
  } catch (error) {
    return res.status(500).json({
      message: "Erreur lors de la récupération du planning.",
      error: error.message
    });
  }
};

// POST /api/schedules
const createSchedule = async (req, res) => {
  try {
    const {
      line,
      direction,
      daysOfWeek,
      departures,
      isActive
    } = req.body;

    const validationError = await validateScheduleData({
      lineId: line,
      direction,
      daysOfWeek,
      departures
    });

    if (validationError) {
      return res.status(400).json({
        message: validationError
      });
    }

    const schedule = await Schedule.create({
      line,
      direction,
      daysOfWeek,
      departures,
      isActive: isActive ?? true
    });

    const result = await populateSchedule(
      Schedule.findById(schedule._id)
    );

    return res.status(201).json({
      message: "Planning créé avec succès.",
      schedule: result
    });
  } catch (error) {
    return res.status(500).json({
      message: "Erreur lors de la création du planning.",
      error: error.message
    });
  }
};

// PUT /api/schedules/:id
const updateSchedule = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: "Identifiant de planning invalide."
      });
    }

    const schedule = await Schedule.findById(req.params.id);

    if (!schedule) {
      return res.status(404).json({
        message: "Planning introuvable."
      });
    }

    const updatedData = {
      line: req.body.line ?? schedule.line,
      direction: req.body.direction ?? schedule.direction,
      daysOfWeek: req.body.daysOfWeek ?? schedule.daysOfWeek,
      departures: req.body.departures ?? schedule.departures,
      isActive: req.body.isActive ?? schedule.isActive
    };

    if (typeof updatedData.isActive !== "boolean") {
      return res.status(400).json({
        message: "isActive doit être un booléen."
      });
    }

    const validationError = await validateScheduleData({
      lineId: updatedData.line,
      direction: updatedData.direction,
      daysOfWeek: updatedData.daysOfWeek,
      departures: updatedData.departures
    });

    if (validationError) {
      return res.status(400).json({
        message: validationError
      });
    }

    schedule.line = updatedData.line;
    schedule.direction = updatedData.direction;
    schedule.daysOfWeek = updatedData.daysOfWeek;
    schedule.departures = updatedData.departures;
    schedule.isActive = updatedData.isActive;

    await schedule.save();

    const result = await populateSchedule(
      Schedule.findById(schedule._id)
    );

    return res.status(200).json({
      message: "Planning modifié avec succès.",
      schedule: result
    });
  } catch (error) {
    return res.status(500).json({
      message: "Erreur lors de la modification du planning.",
      error: error.message
    });
  }
};

// DELETE /api/schedules/:id
const deleteSchedule = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: "Identifiant de planning invalide."
      });
    }

    const schedule = await Schedule.findById(req.params.id);

    if (!schedule) {
      return res.status(404).json({
        message: "Planning introuvable."
      });
    }

    await Schedule.findByIdAndDelete(req.params.id);

    return res.status(200).json({
      message: "Planning supprimé avec succès."
    });
  } catch (error) {
    return res.status(500).json({
      message: "Erreur lors de la suppression du planning.",
      error: error.message
    });
  }
};

module.exports = {
  getSchedules,
  getScheduleById,
  createSchedule,
  updateSchedule,
  deleteSchedule
};
