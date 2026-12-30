const Bus = require("../models/Bus");
const BusLine = require("../models/BusLine");
const Schedule = require("../models/Schedule");
const Trip = require("../models/Trip");
require("../models/BusStop");
const asyncHandler = require("../utils/asyncHandler");

// Départs restants aujourd'hui d'après les horaires fixes (Tunisie : UTC+1)
const plannedDepartures = (schedules, lines, now) => {
  const date = now.toLocaleDateString("en-CA", { timeZone: "Africa/Tunis" }); // AAAA-MM-JJ
  const day = new Date(`${date}T12:00:00Z`).getUTCDay();
  const byId = new Map(lines.map((l) => [String(l._id), l.toObject()]));

  return schedules
    .filter((s) => s.daysOfWeek.includes(day))
    .flatMap((s) => {
      const line = byId.get(String(s.line?._id));
      if (!line) return [];
      // Au retour, l'origine et la destination sont inversées
      const shown = s.direction === "retour"
        ? { ...line, origin: line.destination, destination: line.origin }
        : line;

      return s.departures
        .filter((d) => d.stopTimes[0]?.departureTime)
        .map((d) => ({
          _id: d._id,
          line: shown,
          status: "scheduled",
          departureTime: new Date(`${date}T${d.stopTimes[0].departureTime}:00+01:00`)
        }))
        .filter((d) => d.departureTime >= now);
    });
};

const getHomeData = asyncHandler(async (req, res) => {
  const now = new Date();
  const [lines, schedules, trips, buses] = await Promise.all([
    BusLine.find({ isActive: true })
      .select("code name origin destination stops")
      .populate("stops", "name address location")
      .sort({ code: 1 }),
    Schedule.find({ isActive: true })
      .select("line direction daysOfWeek departures")
      .populate("line", "code name origin destination")
      .populate("departures.stopTimes.stop", "name"),
    Trip.find({
      $or: [
        { status: "scheduled", departureTime: { $gte: now } },
        { status: { $in: ["in_progress", "delayed"] } }
      ]
    })
      .select("line bus departureTime expectedArrivalTime status")
      .populate("line", "code name origin destination")
      .populate("bus", "label registrationNumber currentLocation")
      .sort({ departureTime: 1 })
      .limit(30),
    Bus.find({ status: { $in: ["available", "in_service"] } })
      .select("label registrationNumber capacity status currentLocation")
  ]);

  // Un trajet affecté remplace l'horaire fixe de la même ligne à la même minute
  const key = (line, time) => `${line?._id}-${Math.floor(new Date(time) / 60000)}`;
  const assigned = trips.filter((t) => t.line);
  const taken = new Set(assigned.map((t) => key(t.line, t.departureTime)));
  const departures = [
    ...assigned,
    ...plannedDepartures(schedules, lines, now)
      .filter((d) => !taken.has(key(d.line, d.departureTime)))
  ].sort((a, b) => new Date(a.departureTime) - new Date(b.departureTime));

  const alerts = assigned
    .filter((t) => t.status === "delayed")
    .map((t) => ({ message: `Delay on line ${t.line.code}` }));

  res.status(200).json({
    lines,
    schedules,
    trips,
    departures,
    buses,
    alerts,
    stats: {
      activeBuses: buses.length,
      activeLines: lines.length,
      upcomingDepartures: departures.length,
      alerts: alerts.length
    }
  });
});

module.exports = { getHomeData };