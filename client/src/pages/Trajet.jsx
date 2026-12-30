import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import Layout, { card, input, primaryBtn } from "./Layout";
import TableTrajets from "./TableTrajets";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

const API = {
  lines: "/api/lines",
  stops: "/api/stops",
  buses: "/api/buses",
  drivers: "/api/auth",
  trips: "/api/trips",
  schedules: "/api/schedules",
};

const DAYS = [
  { value: 0, label: "Dimanche" },
  { value: 1, label: "Lundi" },
  { value: 2, label: "Mardi" },
  { value: 3, label: "Mercredi" },
  { value: 4, label: "Jeudi" },
  { value: 5, label: "Vendredi" },
  { value: 6, label: "Samedi" },
];

const getId = (item) =>
  item ? String(item._id || item.id || item) : "";

const getArray = (data, key) =>
  Array.isArray(data) ? data : Array.isArray(data?.[key]) ? data[key] : [];

const driverName = (driver) => {
  if (!driver) return "Non affecté";
  if (typeof driver === "string") return driver;

  return `${driver.prenom || ""} ${driver.nom || ""}`.trim() ||
    driver.email ||
    "Chauffeur";
};

const busName = (bus) => {
  if (!bus) return "Bus inconnu";
  if (typeof bus === "string") return bus;

  return bus.registrationNumber || bus.label || "Bus";
};

const dateFormat = (date) => {
  if (!date) return "-";

  return new Date(date).toLocaleString("fr-FR", {
    dateStyle: "short",
    timeStyle: "short",
  });
};

const makeDeparture = (stops) => ({
  stopTimes: stops.map((stop) => ({
    stop: getId(stop),
    arrivalTime: "",
    departureTime: "",
  })),
});
const handleEditTrip = (trip) => {
  setEditingTrip(trip);
  setShowTripModal(true);
};

const handleSuspendTrip = async (trip) => {
  const isSuspended = trip.status === "suspended";

  const message = isSuspended
    ? "Voulez-vous réactiver ce trajet ?"
    : "Voulez-vous suspendre ce trajet ?";

  if (!window.confirm(message)) return;

  try {
    const newStatus = isSuspended ? "scheduled" : "suspended";

    await api(`/trips/${trip._id}`, "PUT", {
      status: newStatus
    });

    await loadTrips();
  } catch (error) {
    alert(error.message || "Une erreur est survenue.");
  }
};

const handleDeleteTrip = async (trip) => {
  if (
    !window.confirm(
      "Êtes-vous sûr de vouloir supprimer définitivement ce trajet ?"
    )
  ) {
    return;
  }

  try {
    await api(`/trips/${trip._id}`, "DELETE");
    await loadTrips();
  } catch (error) {
    alert(error.message || "Impossible de supprimer ce trajet.");
  }
};


const isPopulated = (stop) =>
  typeof stop === "object" && stop !== null;

export default function Trajet() {
  // ==================================================
  // CARTE
  // ==================================================

  const mapEl = useRef(null);
  const map = useRef(null);
  const markersLayer = useRef(null);
  const routeLayer = useRef(null);

  // ==================================================
  // DONNÉES
  // ==================================================

  const [lines, setLines] = useState([]);
  const [stops, setStops] = useState([]);
  const [buses, setBuses] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [trips, setTrips] = useState([]);
  const [schedules, setSchedules] = useState([]);

  // ==================================================
  // CRÉATION LIGNE
  // ==================================================

  const [draft, setDraft] = useState([]);
  const [lineCode, setLineCode] = useState("");
  const [lineName, setLineName] = useState("");
  const [selectedLine, setSelectedLine] = useState(null);

  // ==================================================
  // CRÉATION ARRÊT
  // ==================================================

  const [pending, setPending] = useState(null);
  const [stopName, setStopName] = useState("");
  const [stopAddress, setStopAddress] = useState("");

  // ==================================================
  // AFFECTATION TRIP
  // ==================================================

  const [selectedBus, setSelectedBus] = useState("");
  const [selectedDriver, setSelectedDriver] = useState("");
  const [departureTime, setDepartureTime] = useState("");
  const [expectedArrivalTime, setExpectedArrivalTime] = useState("");

  // ==================================================
  // GESTION SCHEDULE
  // ==================================================

  const [scheduleLineId, setScheduleLineId] = useState("");
  const [scheduleDirection, setScheduleDirection] = useState("aller");
  const [scheduleDays, setScheduleDays] = useState([1, 2, 3, 4, 5]);
  const [scheduleDepartures, setScheduleDepartures] = useState([]);
  const [scheduleActive, setScheduleActive] = useState(true);
  const [editingScheduleId, setEditingScheduleId] = useState("");
  const [scheduleFilterLine, setScheduleFilterLine] = useState("all");

  // ==================================================
  // INTERFACE
  // ==================================================

  const [activeTab, setActiveTab] = useState("lines");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // ==================================================
  // REQUÊTES API
  // ==================================================

  const request = useCallback(async (endpoint, options = {}) => {
    const token = localStorage.getItem("token");

    const response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.headers,
      },
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(data.message || "Une erreur est survenue.");
    }

    return data;
  }, []);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const results = await Promise.all([
        request(API.lines),
        request(API.stops),
        request(API.buses),
        request(API.drivers),
        request(API.trips),
        request(API.schedules),
      ]);

      setLines(getArray(results[0], "lines"));
      setStops(getArray(results[1], "stops"));
      setBuses(getArray(results[2], "buses"));
      setDrivers(getArray(results[3], "chauffeurs"));
      setTrips(getArray(results[4], "trips"));
      setSchedules(getArray(results[5], "schedules"));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [request]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // ==================================================
  // INITIALISATION LEAFLET
  // ==================================================

  useEffect(() => {
    if (!mapEl.current || map.current) return;

    const instance = L.map(mapEl.current).setView(
      [36.8065, 10.1815],
      12
    );

    L.tileLayer(
      "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
      {
        attribution: "&copy; OpenStreetMap contributors",
        maxZoom: 19,
      }
    ).addTo(instance);

    markersLayer.current = L.layerGroup().addTo(instance);
    routeLayer.current = L.layerGroup().addTo(instance);

    instance.on("click", (event) => {
      setPending({
        latitude: event.latlng.lat,
        longitude: event.latlng.lng,
      });

      setStopName("");
      setStopAddress("");
    });

    map.current = instance;

    return () => {
      instance.remove();
      map.current = null;
    };
  }, []);

  const findStop = useCallback(
    (id) => stops.find((stop) => getId(stop) === String(id)),
    [stops]
  );

  const coordinates = useCallback((stop) => {
    if (!stop?.location) return null;

    const lat = Number(stop.location.latitude);
    const lng = Number(stop.location.longitude);

    if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
      return null;
    }

    return [lat, lng];
  }, []);

  // ==================================================
  // AFFICHAGE CARTE
  // ==================================================

  useEffect(() => {
    if (!map.current || !markersLayer.current || !routeLayer.current) {
      return;
    }

    markersLayer.current.clearLayers();
    routeLayer.current.clearLayers();

    stops.forEach((stop) => {
      const position = coordinates(stop);
      if (!position) return;

      const selected = draft.includes(getId(stop));

      L.circleMarker(position, {
        radius: selected ? 10 : 7,
        color: selected ? "#ea580c" : "#0f766e",
        fillColor: selected ? "#fb923c" : "#14b8a6",
        fillOpacity: 0.9,
        weight: 2,
      })
        .bindTooltip(stop.name || "Arrêt")
        .on("click", (event) => {
          L.DomEvent.stopPropagation(event);
          setPending(null);

          setDraft((current) =>
            current.includes(getId(stop))
              ? current
              : [...current, getId(stop)]
          );
        })
        .addTo(markersLayer.current);
    });

    if (pending) {
      L.circleMarker(
        [pending.latitude, pending.longitude],
        {
          radius: 9,
          color: "#dc2626",
          fillColor: "#f87171",
          fillOpacity: 0.9,
          dashArray: "4",
        }
      )
        .bindTooltip("Nouvel arrêt")
        .addTo(markersLayer.current);
    }

    const draftCoords = draft
      .map(findStop)
      .map(coordinates)
      .filter(Boolean);

    if (draftCoords.length) {
      L.polyline(draftCoords, {
        color: "#ea580c",
        weight: 5,
        opacity: 0.9,
      }).addTo(routeLayer.current);
    }

    if (selectedLine && draft.length === 0) {
      const lineStops = (selectedLine.stops || [])
        .map((stop) => isPopulated(stop) ? stop : findStop(stop))
        .filter(Boolean);

      const positions = lineStops
        .map(coordinates)
        .filter(Boolean);

      if (positions.length) {
        L.polyline(positions, {
          color: "#2563eb",
          weight: 5,
          opacity: 0.85,
        }).addTo(routeLayer.current);
      }
    }
  }, [stops, draft, pending, selectedLine, findStop, coordinates]);

  // ==================================================
  // AJOUT ARRÊT
  // ==================================================

  const addStop = async (event) => {
    event.preventDefault();

    if (!pending || !stopName.trim()) return;

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const result = await request(API.stops, {
        method: "POST",
        body: JSON.stringify({
          name: stopName.trim(),
          address: stopAddress.trim(),
          location: {
            latitude: pending.latitude,
            longitude: pending.longitude,
          },
        }),
      });

      const stop = result.stop || result;

      if (!getId(stop)) {
        throw new Error("Identifiant de l'arrêt absent.");
      }

      setStops((current) => [...current, stop]);
      setDraft((current) => [...current, getId(stop)]);

      setPending(null);
      setStopName("");
      setStopAddress("");

      setSuccess("Arrêt ajouté avec succès.");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  // ==================================================
  // CRÉATION LIGNE
  // ==================================================

  const saveLine = async () => {
    if (!lineCode.trim() || !lineName.trim() || draft.length < 2) {
      setError("Saisissez le code, le nom et sélectionnez au moins deux arrêts.");
      return;
    }

    const selectedStops = draft.map(findStop).filter(Boolean);

    if (selectedStops.length < 2) {
      setError("Certains arrêts sont introuvables.");
      return;
    }

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const result = await request(API.lines, {
        method: "POST",
        body: JSON.stringify({
          code: lineCode.trim(),
          name: lineName.trim(),
          origin: selectedStops[0].name,
          destination: selectedStops[selectedStops.length - 1].name,
          stops: draft,
        }),
      });

      const newLine = result.line || result;

      setLines((current) => [...current, newLine]);
      setSelectedLine(newLine);

      setDraft([]);
      setLineCode("");
      setLineName("");

      setSuccess("Ligne créée avec succès.");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const selectLine = (line) => {
    setSelectedLine(line);
    setDraft([]);
    setPending(null);

    const lineStops = (line.stops || [])
      .map((stop) => isPopulated(stop) ? stop : findStop(stop))
      .filter(Boolean);

    const positions = lineStops
      .map(coordinates)
      .filter(Boolean);

    if (positions.length && map.current) {
      map.current.fitBounds(positions, { padding: [40, 40] });
    }
  };

  const deleteLine = async (id) => {
    const usedByTrip = trips.some(
      (trip) => getId(trip.line) === id
    );

    const usedBySchedule = schedules.some(
      (schedule) => getId(schedule.line) === id
    );

    if (usedByTrip || usedBySchedule) {
      setError("Cette ligne est utilisée par un trajet ou un planning. Supprimez d'abord les éléments concernés.");
      return;
    }

    if (!window.confirm("Voulez-vous vraiment supprimer cette ligne ?")) {
      return;
    }

    try {
      await request(`${API.lines}/${id}`, { method: "DELETE" });

      setLines((current) =>
        current.filter((line) => getId(line) !== id)
      );

      if (getId(selectedLine) === id) {
        setSelectedLine(null);
      }

      setSuccess("Ligne supprimée.");
    } catch (err) {
      setError(err.message);
    }
  };

  // ==================================================
  // SCHEDULE : PLANNING HEBDOMADAIRE
  // ==================================================

  const selectedScheduleLine = useMemo(
    () => lines.find((line) => getId(line) === scheduleLineId) || null,
    [lines, scheduleLineId]
  );

  const scheduleStops = useMemo(() => {
    const ordered = (selectedScheduleLine?.stops || [])
      .map((stop) => isPopulated(stop) ? stop : findStop(stop))
      .filter(Boolean);

    return scheduleDirection === "retour"
      ? [...ordered].reverse()
      : ordered;
  }, [selectedScheduleLine, scheduleDirection, findStop]);

  const resetScheduleForm = () => {
    setEditingScheduleId("");
    setScheduleLineId("");
    setScheduleDirection("aller");
    setScheduleDays([1, 2, 3, 4, 5]);
    setScheduleDepartures([]);
    setScheduleActive(true);
  };

  const changeScheduleLine = (lineId) => {
    setScheduleLineId(lineId);
    setEditingScheduleId("");

    const line = lines.find((item) => getId(item) === lineId);

    const ordered = (line?.stops || [])
      .map((stop) => isPopulated(stop) ? stop : findStop(stop))
      .filter(Boolean);

    const route = scheduleDirection === "retour"
      ? [...ordered].reverse()
      : ordered;

    setScheduleDepartures(
      route.length >= 2 ? [makeDeparture(route)] : []
    );
  };

  const changeScheduleDirection = (direction) => {
    setScheduleDirection(direction);

    const ordered = (selectedScheduleLine?.stops || [])
      .map((stop) => isPopulated(stop) ? stop : findStop(stop))
      .filter(Boolean);

    const route = direction === "retour"
      ? [...ordered].reverse()
      : ordered;

    setScheduleDepartures(
      route.length >= 2 ? [makeDeparture(route)] : []
    );
  };

  const addScheduleDeparture = () => {
    if (scheduleStops.length < 2) {
      setError("La ligne doit contenir au moins deux arrêts.");
      return;
    }

    setScheduleDepartures((current) => [
      ...current,
      makeDeparture(scheduleStops),
    ]);
  };

  const removeScheduleDeparture = (departureIndex) => {
    setScheduleDepartures((current) =>
      current.filter((_, index) => index !== departureIndex)
    );
  };

  const updateStopTime = (
    departureIndex,
    stopIndex,
    field,
    value
  ) => {
    setScheduleDepartures((current) =>
      current.map((departure, dIndex) => {
        if (dIndex !== departureIndex) return departure;

        return {
          ...departure,
          stopTimes: departure.stopTimes.map((item, sIndex) =>
            sIndex === stopIndex
              ? { ...item, [field]: value }
              : item
          ),
        };
      })
    );
  };

  const toggleScheduleDay = (day) => {
    setScheduleDays((current) =>
      current.includes(day)
        ? current.filter((item) => item !== day)
        : [...current, day].sort((a, b) => a - b)
    );
  };

  const validateSchedule = () => {
    if (!scheduleLineId) return "Choisissez une ligne.";
    if (scheduleDays.length === 0) return "Sélectionnez au moins un jour.";
    if (scheduleDepartures.length === 0) return "Ajoutez au moins un départ.";
    if (scheduleStops.length < 2) return "La ligne doit avoir au moins deux arrêts.";

    const toMinutes = (time) => {
      const [hours, minutes] = time.split(":").map(Number);
      return hours * 60 + minutes;
    };

    for (let d = 0; d < scheduleDepartures.length; d++) {
      const times = scheduleDepartures[d].stopTimes;

      if (times.length !== scheduleStops.length) {
        return `Le départ ${d + 1} ne contient pas tous les arrêts.`;
      }

      for (let s = 0; s < times.length; s++) {
        const item = times[s];

        if (getId(item.stop) !== getId(scheduleStops[s])) {
          return "L'ordre des arrêts ne correspond pas à la direction choisie.";
        }

        if (s === 0 && !item.departureTime) {
          return `Indiquez le départ au premier arrêt (départ ${d + 1}).`;
        }

        if (s > 0 && !item.arrivalTime) {
          return `Indiquez l'arrivée à l'arrêt ${s + 1}.`;
        }

        if (s < times.length - 1 && !item.departureTime) {
          return `Indiquez le départ à l'arrêt ${s + 1}.`;
        }

        if (s === times.length - 1 && !item.arrivalTime) {
          return `Indiquez l'arrivée au dernier arrêt.`;
        }

        if (
          item.arrivalTime &&
          item.departureTime &&
          item.arrivalTime > item.departureTime
        ) {
          return `À l'arrêt ${s + 1}, l'arrivée doit précéder le départ.`;
        }
      }

      for (let s = 1; s < times.length; s++) {
        if (
          toMinutes(times[s].arrivalTime) <
          toMinutes(times[s - 1].departureTime)
        ) {
          return `Les heures du départ ${d + 1} ne sont pas chronologiques.`;
        }
      }
    }

    const firstTimes = scheduleDepartures.map(
      (item) => item.stopTimes[0].departureTime
    );

    for (let i = 1; i < firstTimes.length; i++) {
      if (firstTimes[i] <= firstTimes[i - 1]) {
        return "Classez les départs par heure croissante.";
      }
    }

    return "";
  };

  const saveSchedule = async (event) => {
    event.preventDefault();

    const validationError = validateSchedule();

    if (validationError) {
      setError(validationError);
      return;
    }

    const payload = {
      line: scheduleLineId,
      direction: scheduleDirection,
      daysOfWeek: scheduleDays,
      departures: scheduleDepartures.map((departure) => ({
        stopTimes: departure.stopTimes.map((item) => ({
          stop: getId(item.stop),
          arrivalTime: item.arrivalTime || null,
          departureTime: item.departureTime || null,
        })),
      })),
      isActive: scheduleActive,
    };

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const url = editingScheduleId
        ? `${API.schedules}/${editingScheduleId}`
        : API.schedules;

      const result = await request(url, {
        method: editingScheduleId ? "PUT" : "POST",
        body: JSON.stringify(payload),
      });

      if (result.schedule) {
        setSchedules((current) => [
          result.schedule,
          ...current.filter(
            (item) => getId(item) !== getId(result.schedule)
          ),
        ]);
      } else {
        await loadData();
      }

      setSuccess(
        editingScheduleId
          ? "Planning modifié avec succès."
          : "Planning créé avec succès."
      );

      resetScheduleForm();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const editSchedule = (schedule) => {
    setEditingScheduleId(getId(schedule));
    setScheduleLineId(getId(schedule.line));
    setScheduleDirection(schedule.direction);
    setScheduleDays(schedule.daysOfWeek || []);
    setScheduleActive(schedule.isActive !== false);

    setScheduleDepartures(
      (schedule.departures || []).map((departure) => ({
        stopTimes: departure.stopTimes.map((item) => ({
          stop: getId(item.stop),
          arrivalTime: item.arrivalTime || "",
          departureTime: item.departureTime || "",
        })),
      }))
    );

    setActiveTab("schedules");
    setError("");
  };

  const deleteSchedule = async (id) => {
    if (!window.confirm("Supprimer définitivement ce planning ?")) {
      return;
    }

    try {
      await request(`${API.schedules}/${id}`, {
        method: "DELETE",
      });

      setSchedules((current) =>
        current.filter((item) => getId(item) !== id)
      );

      if (editingScheduleId === id) {
        resetScheduleForm();
      }

      setSuccess("Planning supprimé.");
    } catch (err) {
      setError(err.message);
    }
  };

  // ==================================================
  // TRIP : AFFECTATION CONCRÈTE
  // ==================================================
  const addMinute = (time) => {
  if (!time) return undefined;
  const [h, m] = time.split(":").map(Number);
  const total = Math.min(h * 60 + m + 1, 1439);
  return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
};

function TimeField({ label, value, min, error, onChange }) {
  return (
    <label className="text-xs text-secondary">
      {label}
      <input
        required
        type="time"
        min={min}
        className={`${input} mt-1 ${error ? "!border-red-500" : ""}`}
        value={value || ""}
        onChange={(e) => onChange(e.target.value)}
      />
      {error && <span className="mt-1 block text-red-600">{error}</span>}
    </label>
  );
}

  const saveTrip = async (event) => {
    event.preventDefault();

    if (
      !selectedLine ||
      !selectedBus ||
      !selectedDriver ||
      !departureTime
    ) {
      setError("Veuillez remplir tous les champs obligatoires.");
      return;
    }

    const bus = buses.find((item) => getId(item) === selectedBus);
    const driver = drivers.find((item) => getId(item) === selectedDriver);

    if (!bus || !driver) {
      setError("Bus ou chauffeur introuvable.");
      return;
    }

    if (bus.status !== "available") {
      setError("Ce bus n'est pas disponible.");
      return;
    }

    if (driver.disponibilite !== "disponible") {
      setError("Ce chauffeur n'est pas disponible.");
      return;
    }

    const departure = new Date(departureTime);
    const arrival = expectedArrivalTime
      ? new Date(expectedArrivalTime)
      : null;

    if (arrival && arrival <= departure) {
      setError("L'heure d'arrivée doit être après l'heure de départ.");
      return;
    }

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const result = await request(API.trips, {
        method: "POST",
        body: JSON.stringify({
          line: getId(selectedLine),
          bus: selectedBus,
          driver: selectedDriver,
          departureTime: departure.toISOString(),
          ...(arrival
            ? { expectedArrivalTime: arrival.toISOString() }
            : {}),
        }),
      });

      const newTrip = result.trip || result;

      setTrips((current) => [newTrip, ...current]);

      setSelectedBus("");
      setSelectedDriver("");
      setDepartureTime("");
      setExpectedArrivalTime("");

      setSuccess("Trajet affecté avec succès.");

      await loadData();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  // ==================================================
  // DONNÉES CALCULÉES
  // ==================================================

  const availableBuses = buses.filter(
    (bus) => bus.status === "available"
  );

  const availableDrivers = drivers.filter(
    (driver) => driver.disponibilite === "disponible"
  );

  const filteredSchedules = schedules.filter(
    (schedule) =>
      scheduleFilterLine === "all" ||
      getId(schedule.line) === scheduleFilterLine
  );

  const getLineName = (line) => {
    if (!line) return "Ligne inconnue";

    if (typeof line === "string") {
      const found = lines.find((item) => getId(item) === line);
      return found ? `${found.code} — ${found.name}` : "Ligne";
    }

    return `${line.code || ""} — ${line.name || ""}`;
  };

  const getScheduleDays = (days) =>
    DAYS.filter((day) => (days || []).includes(day.value))
      .map((day) => day.label)
      .join(", ");

  // ==================================================
  // RENDU
  // ==================================================

  return (
    <Layout title="Gestion des lignes, horaires et trajets">
      <div className="space-y-space-md">

        {/* ALERTES */}

        {error && (
          <div className="rounded-xl border border-red-300 bg-red-50 p-3 text-sm text-red-700">
            {error}
            <button
              className="float-right font-bold"
              onClick={() => setError("")}
            >
              ×
            </button>
          </div>
        )}

        {success && (
          <div className="rounded-xl border border-green-300 bg-green-50 p-3 text-sm text-green-700">
            {success}
          </div>
        )}

        {/* STATISTIQUES */}

        <div className="grid grid-cols-2 gap-space-sm lg:grid-cols-5">
          <div className={card}>
            <p className="text-sm text-secondary">Lignes</p>
            <h2 className="mt-2 text-2xl font-bold">{lines.length}</h2>
          </div>

          <div className={card}>
            <p className="text-sm text-secondary">Arrêts</p>
            <h2 className="mt-2 text-2xl font-bold">{stops.length}</h2>
          </div>

          <div className={card}>
            <p className="text-sm text-secondary">Horaires fixes</p>
            <h2 className="mt-2 text-2xl font-bold">{schedules.length}</h2>
          </div>

          <div className={card}>
            <p className="text-sm text-secondary">Trajets affectés</p>
            <h2 className="mt-2 text-2xl font-bold">{trips.length}</h2>
          </div>

          <div className={card}>
            <p className="text-sm text-secondary">Bus disponibles</p>
            <h2 className="mt-2 text-2xl font-bold">{availableBuses.length}</h2>
          </div>
        </div>

        {/* NAVIGATION */}

        <div className="flex flex-wrap gap-2">
          {[
            ["lines", "Lignes et arrêts"],
            ["schedules", "Horaires fixes"],
     
            ["trips", "Affecter un trajet"],
            ["list", "Trajets affectés"],
          ].map(([tab, label]) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`rounded-xl px-4 py-3 text-sm font-semibold ${
                activeTab === tab
                  ? "bg-emerald-700 text-white"
                  : "bg-surface-secondary"
              }`}
            >
              {label}
            </button>
          ))}

          <button
            onClick={loadData}
            className="ml-auto rounded-xl border px-4 py-3 text-sm"
            disabled={loading}
          >
            {loading ? "Chargement..." : "Actualiser"}
          </button>
        </div>

        {/* ==================================================
            ONGLET LIGNES ET ARRÊTS
        ================================================== */}

        {activeTab === "lines" && (
          <div className="grid gap-space-lg lg:grid-cols-3">

            <div className="lg:col-span-2">
              <div className={`${card} overflow-hidden p-2`}>
                <h2 className="mb-2 p-2 font-title-md text-title-md">
                  Carte des lignes et arrêts
                </h2>

                <div
                  ref={mapEl}
                  className="z-0 h-[560px] w-full rounded-xl"
                />

                <div className="flex flex-wrap gap-4 p-3 text-xs text-secondary">
                  <span>🟢 Arrêts enregistrés</span>
                  <span>🟠 Arrêts sélectionnés</span>
                  <span>🔵 Ligne visualisée</span>
                  <span>🔴 Nouvel arrêt</span>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-space-md">

              {pending && (
                <form
                  onSubmit={addStop}
                  className={`${card} flex flex-col gap-space-sm`}
                >
                  <h2 className="font-title-md text-title-md">
                    Nouvel arrêt
                  </h2>

                  <p className="text-xs text-secondary">
                    Latitude : {pending.latitude.toFixed(6)}
                    <br />
                    Longitude : {pending.longitude.toFixed(6)}
                  </p>

                  <input
                    required
                    className={input}
                    placeholder="Nom de l'arrêt"
                    value={stopName}
                    onChange={(e) => setStopName(e.target.value)}
                  />

                  <input
                    className={input}
                    placeholder="Adresse facultative"
                    value={stopAddress}
                    onChange={(e) => setStopAddress(e.target.value)}
                  />

                  <button
                    type="submit"
                    className={primaryBtn}
                    disabled={saving}
                  >
                    {saving ? "Enregistrement..." : "Ajouter cet arrêt"}
                  </button>

                  <button
                    type="button"
                    onClick={() => setPending(null)}
                    className="rounded-xl border p-2"
                  >
                    Annuler
                  </button>
                </form>
              )}

              <div className={`${card} space-y-space-sm`}>
                <h2 className="font-title-md text-title-md">
                  Construire une ligne
                </h2>

                <input
                  className={input}
                  placeholder="Code (ex : L12)"
                  value={lineCode}
                  onChange={(e) => setLineCode(e.target.value)}
                />

                <input
                  className={input}
                  placeholder="Nom de la ligne"
                  value={lineName}
                  onChange={(e) => setLineName(e.target.value)}
                />

                <div className="rounded-xl bg-surface-secondary p-3">
                  <div className="mb-2 flex justify-between">
                    <span className="text-sm font-semibold">
                      Arrêts sélectionnés
                    </span>
                    <span>{draft.length}</span>
                  </div>

                  {draft.length === 0 ? (
                    <p className="text-sm text-secondary">
                      Cliquez sur les arrêts de la carte pour construire votre parcours.
                    </p>
                  ) : (
                    <ol className="list-decimal space-y-2 pl-5">
                      {draft.map((id) => (
                        <li
                          key={id}
                          className="flex items-center justify-between gap-2 text-sm"
                        >
                          <span>{findStop(id)?.name || "Arrêt"}</span>

                          <button
                            type="button"
                            className="text-red-600"
                            onClick={() =>
                              setDraft((current) =>
                                current.filter((item) => item !== id)
                              )
                            }
                          >
                            ×
                          </button>
                        </li>
                      ))}
                    </ol>
                  )}
                </div>

                <button
                  className={primaryBtn}
                  disabled={
                    saving ||
                    draft.length < 2 ||
                    !lineCode.trim() ||
                    !lineName.trim()
                  }
                  onClick={saveLine}
                >
                  {saving ? "Enregistrement..." : "Enregistrer la ligne"}
                </button>

                <button
                  className="w-full rounded-xl border p-2 text-sm"
                  onClick={() => {
                    setDraft([]);
                    setSelectedLine(null);
                    setPending(null);
                  }}
                >
                  Réinitialiser le parcours
                </button>
              </div>

              <div className={card}>
                <h2 className="mb-3 font-title-md text-title-md">
                  Arrêts disponibles ({stops.length})
                </h2>

                <div className="max-h-56 space-y-2 overflow-y-auto">
                  {stops.map((stop) => (
                    <div
                      key={getId(stop)}
                      className="flex items-center justify-between gap-2 text-sm"
                    >
                      <span>{stop.name}</span>

                      <button
                        className="text-emerald-700"
                        onClick={() => {
                          setDraft((current) =>
                            current.includes(getId(stop))
                              ? current
                              : [...current, getId(stop)]
                          );
                          setPending(null);
                        }}
                      >
                        + Ajouter
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className={card}>
                <h2 className="mb-3 font-title-md text-title-md">
                  Lignes enregistrées ({lines.length})
                </h2>

                <div className="space-y-3">
                  {lines.map((line) => (
                    <div
                      key={getId(line)}
                      className="rounded-xl border p-3"
                    >
                      <button
                        className="w-full text-left"
                        onClick={() => selectLine(line)}
                      >
                        <p className="font-semibold">
                          {line.code} — {line.name}
                        </p>

                        <p className="mt-1 text-xs text-secondary">
                          {line.origin} → {line.destination}
                        </p>
                      </button>

                      <div className="mt-3 flex justify-between text-xs">
                        <button
                          className="text-blue-600"
                          onClick={() => selectLine(line)}
                        >
                          Voir sur la carte
                        </button>

                        <button
                          className="text-red-600"
                          onClick={() => deleteLine(getId(line))}
                        >
                          Supprimer
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ==================================================
            ONGLET HORAIRES FIXES
        ================================================== */}

        {activeTab === "schedules" && (
          <div className="grid gap-space-lg xl:grid-cols-2">

            {/* FORMULAIRE SCHEDULE */}

            <form
              onSubmit={saveSchedule}
              className={`${card} flex flex-col gap-space-md`}
            >
              <div>
                <h2 className="font-title-md text-title-md">
                  {editingScheduleId
                    ? "Modifier le planning"
                    : "Créer un horaire fixe"}
                </h2>

                <p className="text-sm text-secondary">
                  Définissez les départs hebdomadaires et les heures de passage.
                </p>
              </div>

              {/* LIGNE */}

              <div>
                <label className="mb-1 block text-sm font-semibold">
                  Ligne
                </label>

                <select
                  required
                  className={input}
                  value={scheduleLineId}
                  disabled={Boolean(editingScheduleId)}
                  onChange={(e) => changeScheduleLine(e.target.value)}
                >
                  <option value="">Choisir une ligne</option>

                  {lines.map((line) => (
                    <option key={getId(line)} value={getId(line)}>
                      {line.code} — {line.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* DIRECTION */}

              <div>
                <label className="mb-1 block text-sm font-semibold">
                  Direction
                </label>

                <div className="grid grid-cols-2 gap-2">
                  {["aller", "retour"].map((direction) => (
                    <button
                      key={direction}
                      type="button"
                      disabled={Boolean(editingScheduleId)}
                      onClick={() => changeScheduleDirection(direction)}
                      className={`rounded-xl border p-3 text-sm font-semibold ${
                        scheduleDirection === direction
                          ? "border-emerald-700 bg-emerald-700 text-white"
                          : "bg-surface-secondary"
                      }`}
                    >
                      {direction === "aller" ? "Aller →" : "← Retour"}
                    </button>
                  ))}
                </div>
              </div>

              {/* JOURS */}

              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Jours de circulation
                </label>

                <div className="flex flex-wrap gap-2">
                  {DAYS.map((day) => (
                    <label
                      key={day.value}
                      className={`cursor-pointer rounded-lg border px-3 py-2 text-xs ${
                        scheduleDays.includes(day.value)
                          ? "border-emerald-700 bg-emerald-700 text-white"
                          : "bg-surface-secondary"
                      }`}
                    >
                      <input
                        type="checkbox"
                        className="sr-only"
                        checked={scheduleDays.includes(day.value)}
                        onChange={() => toggleScheduleDay(day.value)}
                      />
                      {day.label.slice(0, 3)}
                    </label>
                  ))}
                </div>
              </div>

              {/* DÉPARTS */}

              <div className="rounded-xl bg-surface-secondary p-3">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-semibold">
                      Départs programmés
                    </h3>
                    <p className="text-xs text-secondary">
                      Ajoutez les heures de passage à chaque arrêt.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={addScheduleDeparture}
                    disabled={!selectedScheduleLine || scheduleStops.length < 2}
                    className="rounded-lg bg-emerald-700 px-3 py-2 text-xs font-semibold text-white disabled:opacity-50"
                  >
                    + Ajouter un départ
                  </button>
                </div>

                {!scheduleLineId && (
                  <p className="text-sm text-secondary">
                    Choisissez une ligne pour afficher ses arrêts.
                  </p>
                )}

                {scheduleDepartures.map((departure, dIndex) => (
                  <div
                    key={dIndex}
                    className="mb-4 rounded-xl border bg-white p-3"
                  >
                    <div className="mb-3 flex items-center justify-between">
                      <h4 className="font-semibold">
                        Départ {dIndex + 1}
                      </h4>

                      <button
                        type="button"
                        className="text-xs text-red-600"
                        onClick={() => removeScheduleDeparture(dIndex)}
                      >
                        Supprimer
                      </button>
                    </div>

                    <div className="space-y-3">
                      {departure.stopTimes.map((stopTime, sIndex) => {
                        const stop = scheduleStops[sIndex];
                        const first = sIndex === 0;
                        const last = sIndex === departure.stopTimes.length - 1;

                        return (
                          <div
                            key={`${getId(stop)}-${sIndex}`}
                            className="rounded-lg border p-3"
                          >
                            <p className="mb-2 text-sm font-semibold">
                              {sIndex + 1}. {stop?.name || "Arrêt"}
                            </p>

                            <div className="grid grid-cols-2 gap-2">
                              {!first && (
                              <TimeField
                                label="Heure d'arrivée"
                                value={stopTime.arrivalTime}
                                min={addMinute(departure.stopTimes[sIndex - 1].departureTime)}
                                error={
                                  stopTime.arrivalTime &&
                                  stopTime.arrivalTime <= departure.stopTimes[sIndex - 1].departureTime
                                    ? "L'arrivée doit être après le départ précédent."
                                    : ""
                                }
                                onChange={(v) => updateStopTime(dIndex, sIndex, "arrivalTime", v)}
                              />
                            )}

                            {!last && (
                              <TimeField
                                label="Heure de départ"
                                value={stopTime.departureTime}
                                min={stopTime.arrivalTime || undefined}
                                error={
                                  stopTime.departureTime &&
                                  stopTime.departureTime < stopTime.arrivalTime
                                    ? "Le départ ne peut pas précéder l'arrivée."
                                    : ""
                                }
                                onChange={(v) => updateStopTime(dIndex, sIndex, "departureTime", v)}
                              />
                            )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>

              {/* ACTIVATION */}

              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={scheduleActive}
                  onChange={(e) => setScheduleActive(e.target.checked)}
                />
                Planning actif
              </label>

              <button
                type="submit"
                className={primaryBtn}
                disabled={saving || !scheduleLineId || !scheduleDepartures.length}
              >
                {saving
                  ? "Enregistrement..."
                  : editingScheduleId
                    ? "Enregistrer les modifications"
                    : "Créer le planning"}
              </button>

              {editingScheduleId && (
                <button
                  type="button"
                  className="rounded-xl border p-2"
                  onClick={resetScheduleForm}
                >
                  Annuler la modification
                </button>
              )}
            </form>

            {/* LISTE DES SCHEDULES */}

            <div className={`${card} space-y-space-md`}>
              <div>
                <h2 className="font-title-md text-title-md">
                  Plannings enregistrés
                </h2>
                <p className="text-sm text-secondary">
                  {schedules.length} planning(s)
                </p>
              </div>

              <select
                className={input}
                value={scheduleFilterLine}
                onChange={(e) => setScheduleFilterLine(e.target.value)}
              >
                <option value="all">Toutes les lignes</option>

                {lines.map((line) => (
                  <option key={getId(line)} value={getId(line)}>
                    {line.code}
                  </option>
                ))}
              </select>

              <div className="space-y-3">
                {filteredSchedules.map((schedule) => (
                  <div
                    key={getId(schedule)}
                    className="rounded-xl border p-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-semibold">
                          {getLineName(schedule.line)}
                        </p>

                        <p className="mt-1 text-xs text-secondary">
                          Direction : {schedule.direction}
                        </p>

                        <p className="mt-1 text-xs text-secondary">
                          {getScheduleDays(schedule.daysOfWeek)}
                        </p>
                      </div>

                      <span
                        className={`rounded-full px-2 py-1 text-xs ${
                          schedule.isActive
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {schedule.isActive ? "Actif" : "Inactif"}
                      </span>
                    </div>

                    <div className="mt-3 space-y-2">
                      {(schedule.departures || []).map((departure, index) => (
                        <div
                          key={index}
                          className="rounded-lg bg-surface-secondary p-2"
                        >
                          <p className="text-xs font-semibold">
                            Départ {index + 1}
                          </p>

                          <p className="mt-1 text-sm">
                            {(departure.stopTimes || []).map((item) => {
                              const name =
                                typeof item.stop === "object"
                                  ? item.stop.name
                                  : findStop(item.stop)?.name || "Arrêt";

                              const time =
                                item.departureTime ||
                                item.arrivalTime ||
                                "--:--";

                              return `${name} (${time})`;
                            }).join(" → ")}
                          </p>
                        </div>
                      ))}
                    </div>

                    <div className="mt-3 flex justify-end gap-3 text-xs">
                      <button
                        className="font-semibold text-blue-600"
                        onClick={() => editSchedule(schedule)}
                      >
                        Modifier
                      </button>

                      <button
                        className="font-semibold text-red-600"
                        onClick={() => deleteSchedule(getId(schedule))}
                      >
                        Supprimer
                      </button>
                    </div>
                  </div>
                ))}

                {filteredSchedules.length === 0 && (
                  <p className="text-sm text-secondary">
                    Aucun planning enregistré.
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ==================================================
            ONGLET AFFECTATION TRIP
        ================================================== */}

        {activeTab === "trips" && (
          <div className="grid gap-space-lg lg:grid-cols-2">
            <form
              onSubmit={saveTrip}
              className={`${card} flex flex-col gap-space-md`}
            >
              <div>
                <h2 className="font-title-md text-title-md">
                  Affecter un trajet réel
                </h2>

                <p className="text-sm text-secondary">
                  Affectez un bus et un chauffeur à un départ précis.
                </p>
              </div>

              <div>
                <label className="mb-1 block text-sm font-semibold">
                  Ligne
                </label>

                <select
                  required
                  className={input}
                  value={getId(selectedLine)}
                  onChange={(e) => {
                    const line = lines.find(
                      (item) => getId(item) === e.target.value
                    );
                    setSelectedLine(line || null);
                  }}
                >
                  <option value="">Choisir une ligne</option>

                  {lines.map((line) => (
                    <option key={getId(line)} value={getId(line)}>
                      {line.code} — {line.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-sm font-semibold">
                  Bus disponible
                </label>

                <select
                  required
                  className={input}
                  value={selectedBus}
                  onChange={(e) => setSelectedBus(e.target.value)}
                >
                  <option value="">Choisir un bus</option>

                  {availableBuses.map((bus) => (
                    <option key={getId(bus)} value={getId(bus)}>
                      {bus.registrationNumber}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-sm font-semibold">
                  Chauffeur disponible
                </label>

                <select
                  required
                  className={input}
                  value={selectedDriver}
                  onChange={(e) => setSelectedDriver(e.target.value)}
                >
                  <option value="">Choisir un chauffeur</option>

                  {availableDrivers.map((driver) => (
                    <option key={getId(driver)} value={getId(driver)}>
                      {driverName(driver)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-sm font-semibold">
                  Date et heure de départ
                </label>

                <input
                  required
                  type="datetime-local"
                  className={input}
                  value={departureTime}
                  onChange={(e) => setDepartureTime(e.target.value)}
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-semibold">
                  Arrivée prévue (facultative)
                </label>

                <input
                  type="datetime-local"
                  className={input}
                  value={expectedArrivalTime}
                  onChange={(e) => setExpectedArrivalTime(e.target.value)}
                />
              </div>

              <button
                type="submit"
                className={primaryBtn}
                disabled={saving}
              >
                {saving ? "Création..." : "Créer le trajet affecté"}
              </button>
            </form>

            <div className={card}>
              <h2 className="font-title-md text-title-md">
                Différence entre planning et trajet
              </h2>

              <div className="mt-3 space-y-3 text-sm">
                <div className="rounded-xl bg-surface-secondary p-3">
                  <p className="font-semibold">Schedule — Horaire fixe</p>
                  <p className="mt-1 text-secondary">
                    Planning hebdomadaire : jours, direction et heures de passage.
                    Il ne réserve pas de bus ni de chauffeur.
                  </p>
                </div>

                <div className="rounded-xl bg-surface-secondary p-3">
                  <p className="font-semibold">Trip — Trajet affecté</p>
                  <p className="mt-1 text-secondary">
                    Départ précis avec une date, un bus, un chauffeur et un statut.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ==================================================
            LISTE DES TRIPS
        ================================================== */}

      

{activeTab === "list" && (
<TableTrajets
  trips={trips}
  lines={lines}
  buses={buses}
  drivers={drivers}
  onEdit={handleEditTrip}
  onSuspend={handleSuspendTrip}
  onDelete={handleDeleteTrip}
/>
)}

      </div>
    </Layout>
  );
}