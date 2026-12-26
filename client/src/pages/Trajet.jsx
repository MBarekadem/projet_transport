
import { useEffect, useRef, useState, useCallback } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import Layout, { card, input, primaryBtn } from "./Layout";

// --------------------------------------------------
// CONFIGURATION API
// Adapte ces URL si tes routes backend sont différentes.
// --------------------------------------------------

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

const ENDPOINTS = {
  lines: "/api/lines",
  stops: "/api/stops",
  buses: "/api/buses",
  drivers: "/api/auth",
  trips: "/api/trips",
};

// --------------------------------------------------
// HELPERS
// --------------------------------------------------

const getId = (item) => {
  if (!item) return "";
  return String(item._id || item.id || item);
};

const getArray = (data, key) => {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.[key])) return data[key];
  return [];
};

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

// --------------------------------------------------
// COMPONENT
// --------------------------------------------------

export default function Trajet() {
  const mapEl = useRef(null);
  const map = useRef(null);
  const markersLayer = useRef(null);
  const routeLayer = useRef(null);

  // Données MongoDB
  const [lines, setLines] = useState([]);
  const [stops, setStops] = useState([]);
  const [buses, setBuses] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [trips, setTrips] = useState([]);

  // Création ligne
  const [draft, setDraft] = useState([]);
  const [lineCode, setLineCode] = useState("");
  const [lineName, setLineName] = useState("");

  // Création arrêt
  const [pending, setPending] = useState(null);
  const [stopName, setStopName] = useState("");
  const [stopAddress, setStopAddress] = useState("");

  // Sélection ligne
  const [selectedLine, setSelectedLine] = useState(null);

  // Création trajet
  const [selectedBus, setSelectedBus] = useState("");
  const [selectedDriver, setSelectedDriver] = useState("");
  const [departureTime, setDepartureTime] = useState("");
  const [expectedArrivalTime, setExpectedArrivalTime] = useState("");

  // Interface
  const [activeTab, setActiveTab] = useState("lines");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // --------------------------------------------------
  // API REQUEST
  // --------------------------------------------------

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

  // --------------------------------------------------
  // CHARGEMENT DES DONNÉES
  // --------------------------------------------------

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const results = await Promise.all([
        request(ENDPOINTS.lines),
        request(ENDPOINTS.stops),
        request(ENDPOINTS.buses),
        request(ENDPOINTS.drivers),
        request(ENDPOINTS.trips),
      ]);

      setLines(getArray(results[0], "lines"));
      setStops(getArray(results[1], "stops"));
      setBuses(getArray(results[2], "buses"));
      setDrivers(getArray(results[3], "chauffeurs"));
      setTrips(getArray(results[4], "trips"));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [request]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // --------------------------------------------------
  // INITIALISATION MAP
  // --------------------------------------------------

  useEffect(() => {
    if (!mapEl.current || map.current) return;

    const instance = L.map(mapEl.current).setView(
      [36.8065, 10.1815],
      12
    );

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors",
      maxZoom: 19,
    }).addTo(instance);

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

  // --------------------------------------------------
  // HELPERS MAP
  // --------------------------------------------------

  const findStop = useCallback(
    (id) => stops.find((stop) => getId(stop) === String(id)),
    [stops]
  );

  const coordinates = useCallback(
    (stop) => {
      if (!stop?.location) return null;

      const lat = Number(stop.location.latitude);
      const lng = Number(stop.location.longitude);

      if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
        return null;
      }

      return [lat, lng];
    },
    []
  );

  // --------------------------------------------------
  // AFFICHAGE DES ARRÊTS ET DES LIGNES
  // --------------------------------------------------

  useEffect(() => {
    if (!map.current || !markersLayer.current || !routeLayer.current) {
      return;
    }

    markersLayer.current.clearLayers();
    routeLayer.current.clearLayers();

    // Tous les arrêts enregistrés
    stops.forEach((stop) => {
      const position = coordinates(stop);
      if (!position) return;

      const selected = draft.includes(getId(stop));

      const marker = L.circleMarker(position, {
        radius: selected ? 10 : 7,
        color: selected ? "#ea580c" : "#0f766e",
        fillColor: selected ? "#fb923c" : "#14b8a6",
        fillOpacity: 0.9,
        weight: 2,
      });

      marker.bindTooltip(stop.name || "Arrêt");

      marker.on("click", (event) => {
        L.DomEvent.stopPropagation(event);

        setPending(null);

        setDraft((current) => {
          const id = getId(stop);

          if (current.includes(id)) return current;

          return [...current, id];
        });
      });

      marker.addTo(markersLayer.current);
    });

    // Point en attente de création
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

    // Parcours en cours de création
    const draftCoordinates = draft
      .map(findStop)
      .map(coordinates)
      .filter(Boolean);

    if (draftCoordinates.length > 0) {
      L.polyline(draftCoordinates, {
        color: "#ea580c",
        weight: 5,
        opacity: 0.9,
      }).addTo(routeLayer.current);
    }

    // Afficher la ligne sélectionnée si aucune création en cours
    if (selectedLine && draft.length === 0) {
      const lineStops = (selectedLine.stops || [])
        .map((stop) => {
          if (typeof stop === "object") return stop;
          return findStop(stop);
        })
        .filter(Boolean);

      const lineCoordinates = lineStops
        .map(coordinates)
        .filter(Boolean);

      if (lineCoordinates.length > 0) {
        L.polyline(lineCoordinates, {
          color: "#2563eb",
          weight: 5,
          opacity: 0.85,
        }).addTo(routeLayer.current);

        lineCoordinates.forEach((position, index) => {
          L.circleMarker(position, {
            radius: 5,
            color: "#1d4ed8",
            fillColor: "#60a5fa",
            fillOpacity: 1,
          })
            .bindTooltip(`Arrêt ${index + 1}`)
            .addTo(routeLayer.current);
        });
      }
    }
  }, [
    stops,
    draft,
    pending,
    selectedLine,
    findStop,
    coordinates,
  ]);

  // --------------------------------------------------
  // AJOUT D'UN ARRÊT
  // --------------------------------------------------

  const addStop = async (event) => {
    event.preventDefault();

    if (!pending || !stopName.trim()) return;

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const created = await request(ENDPOINTS.stops, {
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

      const stop = created.stop || created;

      if (!getId(stop)) {
        throw new Error("L'arrêt a été créé, mais son identifiant est absent de la réponse API.");
      }

      setStops((current) => [...current, stop]);

      // Ajouter directement le nouvel arrêt à la ligne en construction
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

  // --------------------------------------------------
  // CRÉATION D'UNE LIGNE
  // --------------------------------------------------

  const saveLine = async () => {
    if (!lineCode.trim() || !lineName.trim() || draft.length < 2) {
      setError("Complétez le code, le nom et sélectionnez au moins deux arrêts.");
      return;
    }

    const selectedStops = draft.map(findStop).filter(Boolean);

    if (selectedStops.length < 2) {
      setError("Certains arrêts sélectionnés sont introuvables.");
      return;
    }

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const created = await request(ENDPOINTS.lines, {
        method: "POST",
        body: JSON.stringify({
          code: lineCode.trim(),
          name: lineName.trim(),
          origin: selectedStops[0].name,
          destination: selectedStops[selectedStops.length - 1].name,
          stops: draft,
        }),
      });

      const newLine = created.line || created;

      setLines((current) => [...current, newLine]);
      setSelectedLine(newLine);

      setDraft([]);
      setLineCode("");
      setLineName("");

      setSuccess("Ligne créée avec succès.");
      setActiveTab("lines");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  // --------------------------------------------------
  // SÉLECTION D'UNE LIGNE
  // --------------------------------------------------

  const selectLine = (line) => {
    setSelectedLine(line);
    setDraft([]);
    setPending(null);

    const lineStops = (line.stops || [])
      .map((stop) => {
        if (typeof stop === "object") return stop;
        return findStop(stop);
      })
      .filter(Boolean);

    const positions = lineStops
      .map(coordinates)
      .filter(Boolean);

    if (positions.length > 0 && map.current) {
      map.current.fitBounds(positions, { padding: [40, 40] });
    }
  };

  // --------------------------------------------------
  // SUPPRESSION D'UNE LIGNE
  // --------------------------------------------------

  const deleteLine = async (id) => {
    const used = trips.some((trip) => getId(trip.line) === id);

    if (used) {
      setError("Cette ligne est utilisée par un trajet. Supprimez ou modifiez d'abord les trajets concernés.");
      return;
    }

    if (!window.confirm("Voulez-vous vraiment supprimer cette ligne ?")) {
      return;
    }

    try {
      await request(`${ENDPOINTS.lines}/${id}`, {
        method: "DELETE",
      });

      setLines((current) => current.filter((line) => getId(line) !== id));

      if (getId(selectedLine) === id) {
        setSelectedLine(null);
      }

      setSuccess("Ligne supprimée.");
    } catch (err) {
      setError(err.message);
    }
  };

  // --------------------------------------------------
  // CRÉATION D'UN TRAJET
  // --------------------------------------------------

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
      const created = await request(ENDPOINTS.trips, {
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

      const newTrip = created.trip || created;

      setTrips((current) => [...current, newTrip]);

      setSelectedBus("");
      setSelectedDriver("");
      setDepartureTime("");
      setExpectedArrivalTime("");

      setSuccess("Trajet créé avec succès.");

      // Recharger les données pour actualiser les disponibilités
      await loadData();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  // --------------------------------------------------
  // RENDU
  // --------------------------------------------------

  const availableBuses = buses.filter(
    (bus) => bus.status === "available"
  );

  const availableDrivers = drivers.filter(
    (driver) => driver.disponibilite === "disponible"
  );

  return (
    <Layout title="Gestion des lignes et trajets">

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

        <div className="grid grid-cols-2 gap-space-sm lg:grid-cols-4">

          <div className={card}>
            <p className="text-sm text-secondary">Lignes</p>
            <h2 className="mt-2 text-2xl font-bold">{lines.length}</h2>
          </div>

          <div className={card}>
            <p className="text-sm text-secondary">Arrêts</p>
            <h2 className="mt-2 text-2xl font-bold">{stops.length}</h2>
          </div>

          <div className={card}>
            <p className="text-sm text-secondary">Trajets</p>
            <h2 className="mt-2 text-2xl font-bold">{trips.length}</h2>
          </div>

          <div className={card}>
            <p className="text-sm text-secondary">Bus disponibles</p>
            <h2 className="mt-2 text-2xl font-bold">{availableBuses.length}</h2>
          </div>

        </div>

        {/* NAVIGATION */}

        <div className="flex flex-wrap gap-2">

          <button
            onClick={() => {
              setActiveTab("lines");
              setSelectedLine(null);
              setDraft([]);
            }}
            className={`rounded-xl px-4 py-3 text-sm font-semibold ${
              activeTab === "lines"
                ? "bg-emerald-700 text-white"
                : "bg-surface-secondary"
            }`}
          >
            Créer une ligne
          </button>

          <button
            onClick={() => setActiveTab("trips")}
            className={`rounded-xl px-4 py-3 text-sm font-semibold ${
              activeTab === "trips"
                ? "bg-emerald-700 text-white"
                : "bg-surface-secondary"
            }`}
          >
            Affecter un trajet
          </button>

          <button
            onClick={() => setActiveTab("list")}
            className={`rounded-xl px-4 py-3 text-sm font-semibold ${
              activeTab === "list"
                ? "bg-emerald-700 text-white"
                : "bg-surface-secondary"
            }`}
          >
            Liste des trajets
          </button>

          <button
            onClick={loadData}
            className="ml-auto rounded-xl border px-4 py-3 text-sm"
            disabled={loading}
          >
            {loading ? "Chargement..." : "Actualiser"}
          </button>

        </div>

        {/* CARTE */}

        <div className="grid gap-space-lg lg:grid-cols-3">

          <div className="lg:col-span-2">
            <div className={`${card} overflow-hidden p-2`}>
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2 p-2">
                <div>
                  <h2 className="font-title-md text-title-md">
                    Carte des lignes
                  </h2>
                  <p className="text-sm text-secondary">
                    {activeTab === "lines"
                      ? "Cliquez sur la carte pour ajouter un arrêt."
                      : "Visualisez les parcours existants."}
                  </p>
                </div>

                <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800">
                  Tunis, Tunisie
                </span>
              </div>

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

          {/* PANNEAU DROIT */}

          <div className="flex flex-col gap-space-md">

            {/* ---------------------------------- */}
            {/* ONGLET CREATION LIGNE */}
            {/* ---------------------------------- */}

            {activeTab === "lines" && (
              <>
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
                      autoFocus
                      className={input}
                      placeholder="Nom de l'arrêt"
                      value={stopName}
                      onChange={(e) => setStopName(e.target.value)}
                    />

                    <input
                      className={input}
                      placeholder="Adresse (facultative)"
                      value={stopAddress}
                      onChange={(e) => setStopAddress(e.target.value)}
                    />

                    <button
                      type="submit"
                      className={primaryBtn}
                      disabled={saving || !stopName.trim()}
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
                      <span className="font-semibold text-sm">
                        Arrêts sélectionnés
                      </span>
                      <span className="text-sm">{draft.length}</span>
                    </div>

                    {draft.length === 0 ? (
                      <p className="text-sm text-secondary">
                        Cliquez sur les arrêts de la carte pour construire
                        votre parcours.
                      </p>
                    ) : (
                      <ol className="list-decimal space-y-2 pl-5">
                        {draft.map((id, index) => {
                          const stop = findStop(id);

                          return (
                            <li
                              key={id}
                              className="flex items-center justify-between gap-2 text-sm"
                            >
                              <span>{stop?.name || "Arrêt"}</span>

                              <button
                                type="button"
                                className="text-red-600"
                                onClick={() =>
                                  setDraft((current) =>
                                    current.filter((x) => x !== id)
                                  )
                                }
                              >
                                ×
                              </button>
                            </li>
                          );
                        })}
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

                  <div className="max-h-64 space-y-2 overflow-y-auto">
                    {stops.map((stop) => (
                      <div
                        key={getId(stop)}
                        className="flex items-center justify-between gap-2 text-sm"
                      >
                        <span>{stop.name}</span>

                        <button
                          className="text-emerald-700"
                          onClick={() => {
                            setDraft((current) => {
                              const id = getId(stop);
                              return current.includes(id)
                                ? current
                                : [...current, id];
                            });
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

                    {lines.length === 0 && (
                      <p className="text-sm text-secondary">
                        Aucune ligne enregistrée.
                      </p>
                    )}
                  </div>
                </div>
              </>
            )}

            {/* ---------------------------------- */}
            {/* ONGLET CREATION TRAJET */}
            {/* ---------------------------------- */}

            {activeTab === "trips" && (
              <form
                onSubmit={saveTrip}
                className={`${card} flex flex-col gap-space-md`}
              >
                <div>
                  <h2 className="font-title-md text-title-md">
                    Affectation d'un trajet
                  </h2>
                  <p className="text-sm text-secondary">
                    Affectez une ligne à un bus et un chauffeur.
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
                        {bus.registrationNumber} {bus.label ? `— ${bus.label}` : ""}
                      </option>
                    ))}
                  </select>

                  {availableBuses.length === 0 && (
                    <p className="mt-1 text-xs text-red-600">
                      Aucun bus disponible.
                    </p>
                  )}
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

                  {availableDrivers.length === 0 && (
                    <p className="mt-1 text-xs text-red-600">
                      Aucun chauffeur disponible.
                    </p>
                  )}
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
                    onChange={(e) =>
                      setExpectedArrivalTime(e.target.value)
                    }
                  />
                </div>

                <button
                  type="submit"
                  className={primaryBtn}
                  disabled={saving}
                >
                  {saving ? "Création..." : "Créer le trajet"}
                </button>
              </form>
            )}

            {/* ---------------------------------- */}
            {/* ONGLET LISTE DES TRAJETS */}
            {/* ---------------------------------- */}

            {activeTab === "list" && (
              <div className={`${card} space-y-space-md`}>
                <h2 className="font-title-md text-title-md">
                  Trajets enregistrés ({trips.length})
                </h2>

                {trips.length === 0 && (
                  <p className="text-sm text-secondary">
                    Aucun trajet enregistré.
                  </p>
                )}

                {trips.map((trip) => {
                  const line = trip.line;
                  const bus = trip.bus;
                  const driver = trip.driver;

                  return (
                    <div
                      key={getId(trip)}
                      className="rounded-xl border p-3"
                    >
                      <p className="font-semibold">
                        {line?.code || "Ligne"} — {line?.name || ""}
                      </p>

                      <p className="mt-2 text-sm">
                        🚌 {busName(bus)}
                      </p>

                      <p className="text-sm">
                        👤 {driverName(driver)}
                      </p>

                      <p className="mt-2 text-xs text-secondary">
                        Départ : {dateFormat(trip.departureTime)}
                      </p>

                      <p className="text-xs text-secondary">
                        Statut : {trip.status}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}

          </div>
        </div>
      </div>
    </Layout>
  );
}
