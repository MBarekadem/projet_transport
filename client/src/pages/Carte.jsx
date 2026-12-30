import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import logo from "../assets/logo.png";

const API_BASE = (import.meta.env.VITE_API_URL || "http://localhost:5000").replace(/\/$/, "");
const HOME_API = `${API_BASE}/api/public/home`;

const formatTime = (value) => {
  if (!value) return "--:--";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "--:--"
    : date.toLocaleTimeString("fr-TN", { hour: "2-digit", minute: "2-digit" });
};

const getBusName = (bus) =>
  bus?.label || bus?.registrationNumber || "Bus sans numéro";

const getLineName = (line) =>
  line ? `${line.code || ""}${line.name ? ` — ${line.name}` : ""}` : "Ligne non définie";

export default function Carte() {
  const [homeData, setHomeData] = useState({
    lines: [],
    schedules: [],
    trips: [],
    stats: { activeBuses: 0, activeLines: 0, upcomingDepartures: 0, alerts: 0 },
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [selectedLineId, setSelectedLineId] = useState("all");
  const [selectedBusId, setSelectedBusId] = useState("");
  const [selectedStop, setSelectedStop] = useState(null);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [lastSync, setLastSync] = useState(null);

  const loadData = async () => {
    try {
      setError("");
      const response = await fetch(HOME_API);
      if (!response.ok) {
        const body = await response.json().catch(() => ({}));
        throw new Error(body.message || `Erreur serveur (${response.status})`);
      }
      const data = await response.json();
      setHomeData({
        lines: Array.isArray(data.lines) ? data.lines : [],
        schedules: Array.isArray(data.schedules) ? data.schedules : [],
        trips: Array.isArray(data.trips) ? data.trips : [],
        stats: data.stats || {},
      });
      setLastSync(new Date());
    } catch (err) {
      setError(err.message || "Impossible de charger les données du réseau.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    const timer = window.setInterval(loadData, 30000);
    return () => window.clearInterval(timer);
  }, []);

  const stops = useMemo(() => {
    const unique = new Map();
    homeData.lines.forEach((line) => {
      (line.stops || []).forEach((stop) => {
        if (stop?._id && !unique.has(stop._id)) {
          unique.set(stop._id, {
            ...stop,
            lineCodes: [line.code].filter(Boolean),
            lineNames: [line.name].filter(Boolean),
          });
        } else if (stop?._id) {
          const existing = unique.get(stop._id);
          if (line.code && !existing.lineCodes.includes(line.code)) existing.lineCodes.push(line.code);
          if (line.name && !existing.lineNames.includes(line.name)) existing.lineNames.push(line.name);
        }
      });
    });
    return Array.from(unique.values());
  }, [homeData.lines]);

  const buses = useMemo(() => {
    const unique = new Map();
    homeData.trips.forEach((trip) => {
      if (trip.bus?._id) {
        const previous = unique.get(trip.bus._id);
        if (!previous || trip.status === "in_progress" || trip.status === "delayed") {
          unique.set(trip.bus._id, { ...trip.bus, trip });
        }
      }
    });
    return Array.from(unique.values());
  }, [homeData.trips]);

  const visibleTrips = useMemo(() => {
    return homeData.trips.filter((trip) => {
      if (selectedLineId !== "all" && trip.line?._id !== selectedLineId) return false;
      return true;
    });
  }, [homeData.trips, selectedLineId]);

  const visibleStops = useMemo(() => {
    const query = search.trim().toLocaleLowerCase("fr");
    return stops.filter((stop) => {
      const matchesSearch =
        !query ||
        [stop.name, stop.address, ...(stop.lineCodes || []), ...(stop.lineNames || [])]
          .filter(Boolean)
          .some((value) => String(value).toLocaleLowerCase("fr").includes(query));
      const line = homeData.lines.find((item) => item._id === selectedLineId);
      const matchesLine = selectedLineId === "all" || line?.stops?.some((item) => item._id === stop._id);
      return matchesSearch && matchesLine;
    });
  }, [stops, search, selectedLineId, homeData.lines]);

  const selectedBus =
    buses.find((bus) => bus._id === selectedBusId) ||
    buses.find((bus) => bus.trip?.status === "in_progress" || bus.trip?.status === "delayed") ||
    buses[0] ||
    null;

  const selectedTrip = selectedBus?.trip || visibleTrips[0] || null;
  const selectedLine = selectedTrip?.line || homeData.lines.find((line) => line._id === selectedLineId) || null;

  const stats = {
    activeBuses: Number(homeData.stats.activeBuses ?? buses.length),
    activeLines: Number(homeData.stats.activeLines ?? homeData.lines.length),
    upcomingDepartures: Number(homeData.stats.upcomingDepartures ?? 0),
    alerts: Number(homeData.stats.alerts ?? homeData.trips.filter((trip) => trip.status === "delayed").length),
  };

  // Position indicative sur le schéma : les coordonnées GPS réelles restent affichées dans la fiche.
  const getMarkerPosition = (location) => {
    const lat = Number(location?.latitude);
    const lng = Number(location?.longitude);
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
    const left = Math.max(5, Math.min(95, ((lng - 10.05) / 0.25) * 100));
    const top = Math.max(8, Math.min(92, ((36.90 - lat) / 0.18) * 100));
    return { left: `${left}%`, top: `${top}%` };
  };

  return (
    <div className="bg-surface font-body-md text-body-md text-on-surface min-h-screen">
      <header className="fixed top-0 w-full z-50 bg-surface/80 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)]">
        <div className="h-20 max-w-7xl mx-auto px-margin flex items-center justify-between gap-gutter">
          <Link to="/" className="flex items-center gap-space-sm">
            <img alt="Smart TUN_MOVE Logo" className="h-12 w-25 object-contain" src={logo} />
            <span className="font-headline-sm text-headline-sm text-primary tracking-tight">Kari Win ?</span>
          </Link>
          <nav className="hidden lg:flex items-center gap-space-lg">
            <Link className="font-label-lg text-on-surface-variant hover:text-on-surface transition-colors" to="/">Home</Link>
            <Link className="font-label-lg bg-primary-fixed text-on-primary-fixed rounded-lg px-3 py-1.5" to="/map">Live Map</Link>
            <Link className="font-label-lg text-on-surface-variant hover:text-on-surface transition-colors" to="/lines">Lines & Timetables</Link>
            <Link className="font-label-lg text-on-surface-variant hover:text-on-surface transition-colors" to="/ticker">Digital Tickets</Link>
          </nav>
          <Link className="font-label-lg bg-primary text-on-primary hover:bg-primary-container px-space-md py-space-sm rounded-lg transition-colors" to="/sign_in">Login</Link>
        </div>
      </header>

      <div className="pt-20 w-full bg-surface-container-low/70 backdrop-blur-md px-margin py-space-sm">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-space-sm text-on-surface-variant">
          <div className="flex items-center gap-space-sm flex-wrap">
            <span className={`relative flex h-2.5 w-2.5 rounded-full ${error ? "bg-secondary" : "bg-emerald-500"}`} />
            <span className="font-label-sm font-semibold tracking-wide text-on-surface">RÉSEAU TUN_MOVE</span>
            <span className="text-outline-variant">•</span>
            <span className="font-label-sm">{loading ? "Chargement des données..." : `${buses.length} bus liés aux trajets affichés`}</span>
            <span className="text-outline-variant">•</span>
            <span className="font-label-sm text-primary">{lastSync ? `Mis à jour à ${formatTime(lastSync)}` : "En attente de synchronisation"}</span>
          </div>
          <div className="flex items-center gap-space-sm">
            <span className="material-symbols-outlined text-[16px] text-primary">cloud_done</span>
            <span className="font-label-sm">Données issues du serveur TUN_MOVE</span>
            <button onClick={loadData} className="ml-2 px-3 py-1.5 rounded-lg bg-surface-container-high hover:bg-surface-variant text-sm">Actualiser</button>
          </div>
        </div>
      </div>

      <section className="w-full bg-surface shadow-sm sticky top-20 z-40">
        <div className="max-w-7xl mx-auto px-margin py-space-sm flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-space-md">
          <div className="relative flex items-center gap-space-sm flex-1 max-w-xl">
            <span className="material-symbols-outlined absolute left-3.5 text-primary text-[20px] pointer-events-none">search</span>
            <input
              autoComplete="off"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              onFocus={() => setShowSuggestions(true)}
              onBlur={() => window.setTimeout(() => setShowSuggestions(false), 150)}
              className="w-full pl-10 pr-10 py-2 bg-surface-container-low rounded-xl text-on-surface placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-primary transition-all"
              placeholder="Rechercher un arrêt, une station ou une adresse..."
            />
            {search && <button onMouseDown={(event) => event.preventDefault()} onClick={() => setSearch("")} className="absolute right-3 text-on-surface-variant"><span className="material-symbols-outlined text-[18px]">close</span></button>}
            {showSuggestions && (
              <div className="absolute top-full left-0 right-0 mt-1.5 bg-surface-container-lowest rounded-2xl shadow-xl overflow-hidden z-50">
                <div className="p-3 bg-surface-container-low flex justify-between text-xs text-on-surface-variant">
                  <span>Arrêts disponibles dans vos lignes</span><span>{visibleStops.length} résultat(s)</span>
                </div>
                <div className="max-h-72 overflow-y-auto divide-y divide-surface-container-low">
                  {visibleStops.slice(0, 12).map((stop) => (
                    <button key={stop._id} onMouseDown={(event) => event.preventDefault()} onClick={() => { setSelectedStop(stop); setSearch(stop.name); setShowSuggestions(false); }} className="w-full p-3 text-left hover:bg-surface-container-low flex items-center justify-between gap-3">
                      <span><strong className="block text-sm">{stop.name}</strong><span className="text-xs text-on-surface-variant">{stop.address || "Adresse non renseignée"} · {(stop.lineCodes || []).join(", ")}</span></span>
                      <span className="material-symbols-outlined text-primary">near_me</span>
                    </button>
                  ))}
                  {!loading && visibleStops.length === 0 && <p className="p-4 text-sm text-on-surface-variant">Aucun arrêt correspondant.</p>}
                </div>
              </div>
            )}
          </div>
          <div className="flex items-center gap-2 overflow-x-auto">
            <button onClick={() => setSelectedLineId("all")} className={`px-3.5 py-1.5 rounded-full text-sm whitespace-nowrap ${selectedLineId === "all" ? "bg-primary text-on-primary" : "bg-surface-container-high text-on-surface"}`}>Toutes les lignes ({homeData.lines.length})</button>
            {homeData.lines.map((line) => (
              <button key={line._id} onClick={() => setSelectedLineId(line._id)} className={`px-3.5 py-1.5 rounded-full text-sm whitespace-nowrap ${selectedLineId === line._id ? "bg-primary text-on-primary" : "bg-surface-container-high text-on-surface"}`}>
                {line.code}
              </button>
            ))}
          </div>
        </div>
      </section>

      {error && (
        <div className="max-w-7xl mx-auto px-margin pt-4">
          <div className="rounded-xl border border-red-200 bg-red-50 text-red-800 p-4 flex flex-col sm:flex-row justify-between gap-3">
            <span><strong>Erreur de connexion :</strong> {error}</span>
            <button onClick={loadData} className="font-semibold underline">Réessayer</button>
          </div>
        </div>
      )}

      <main className="relative w-full min-h-[760px] bg-[#EBECE7] overflow-hidden select-none">
        <div className="absolute inset-0 pointer-events-none">
          <svg className="w-full h-full" fill="none" preserveAspectRatio="xMidYMid slice" viewBox="0 0 1600 900" xmlns="http://www.w3.org/2000/svg">
            <rect fill="#F4F2EA" height="900" width="1600" />
            <path d="M 1020 0 C 1040 180 1100 240 1140 310 C 1170 360 1170 420 1140 500 C 1100 600 1180 750 1300 900 L 1600 900 L 1600 0 Z" fill="#CDE3DE" />
            <path d="M 580 430 C 650 370 820 370 940 430 C 970 470 970 520 920 560 C 850 600 700 610 600 560 C 560 520 550 470 580 430 Z" fill="#D6EBE6" stroke="#AECDC5" strokeWidth="2" />
            <path d="M 200 480 Q 400 480 540 490 M 450 120 L 490 850 M 450 490 L 250 820 M 520 380 Q 750 250 1000 240 M 940 490 L 1180 880" stroke="#E2DEC6" strokeWidth="4" />
            <path d="M 540 490 C 700 490 820 480 960 480 C 1020 450 1050 370 1080 320 C 1120 270 1170 210 1220 180 C 1260 150 1290 150 1330 160" fill="none" stroke="#003629" strokeLinecap="round" strokeWidth="7" />
            <path d="M 520 530 C 530 610 550 690 610 760 C 660 820 730 850 820 860" fill="none" stroke="#A23E18" strokeWidth="6" />
            <path d="M 520 510 C 470 470 450 390 460 310 C 470 230 500 170 540 110" fill="none" stroke="#1B4D3E" strokeWidth="6" />
            <path d="M 460 410 C 370 410 280 430 200 450 C 140 460 100 470 60 480" fill="none" stroke="#4D2400" strokeWidth="6" />
            <text fill="#707974" fontSize="18" x="590" y="475">LAC DE TUNIS</text>
            <text fill="#376757" fontSize="18" x="1280" y="320">GOLFE DE TUNIS</text>
            <text fill="#58635F" fontSize="18" x="440" y="580">Médina de Tunis</text>
            <text fill="#58635F" fontSize="18" x="1220" y="270">Colline de Byrsa</text>
          </svg>
        </div>

        {buses.map((bus) => {
          const position = getMarkerPosition(bus.currentLocation);
          return position ? (
            <button key={bus._id} onClick={() => setSelectedBusId(bus._id)} style={position} className={`absolute -translate-x-1/2 -translate-y-1/2 z-20 rounded-xl p-2 shadow-lg border-2 border-white ${selectedBus?._id === bus._id ? "bg-primary text-white scale-110" : "bg-secondary text-white"}`} title={getBusName(bus)}>
              <span className="material-symbols-outlined text-[20px]">directions_bus</span>
              <span className="absolute top-full left-1/2 -translate-x-1/2 mt-1 whitespace-nowrap rounded bg-white px-1.5 py-0.5 text-[10px] text-on-surface shadow">{bus.registrationNumber || bus.label || "Bus"}</span>
            </button>
          ) : null;
        })}

        <div className="absolute top-5 left-5 z-30 bg-surface-container-lowest/95 backdrop-blur rounded-xl p-3 shadow-lg max-w-xs">
          <p className="text-xs font-semibold text-primary">CARTE DU RÉSEAU</p>
          <p className="text-xs text-on-surface-variant mt-1">Les bus avec coordonnées GPS sont positionnés sur le schéma. Les positions manquantes ne sont pas inventées.</p>
          {loading && <p className="text-xs mt-2">Chargement...</p>}
          {!loading && buses.length === 0 && <p className="text-xs mt-2">Aucun bus associé aux trajets retournés.</p>}
        </div>

        <aside className="absolute top-5 right-5 bottom-5 w-[min(420px,calc(100%-2.5rem))] z-30 flex flex-col pointer-events-auto">
          <div className="bg-surface-container-lowest/95 backdrop-blur-xl rounded-2xl shadow-xl flex flex-col h-full overflow-hidden">
            <div className="p-5 bg-surface-container-low/70">
              <div className="flex items-center justify-between gap-2">
                <span className="px-2.5 py-1 rounded-full bg-primary text-white text-xs font-bold">{selectedBus ? getBusName(selectedBus) : "Aucun bus sélectionné"}</span>
                {selectedTrip && <span className={`px-2 py-1 rounded-full text-xs font-semibold ${selectedTrip.status === "delayed" ? "bg-red-100 text-red-700" : "bg-emerald-100 text-emerald-700"}`}>{selectedTrip.status === "delayed" ? "En retard" : selectedTrip.status === "in_progress" ? "En circulation" : "Programmé"}</span>}
              </div>
              <h2 className="font-headline-sm text-primary tracking-tight mt-3">{selectedLine ? getLineName(selectedLine) : "Informations du réseau"}</h2>
              <p className="text-sm text-on-surface-variant mt-1">{selectedLine ? `${selectedLine.origin || "Départ non défini"} → ${selectedLine.destination || "Destination non définie"}` : "Sélectionnez un bus ou une ligne."}</p>
            </div>

            <div className="p-4 grid grid-cols-2 gap-2 bg-surface-container-lowest">
              <div className="bg-surface-container-low p-3 rounded-xl">
                <span className="text-xs text-on-surface-variant">Départ du trajet</span>
                <div className="font-bold text-primary mt-1">{formatTime(selectedTrip?.departureTime)}</div>
              </div>
              <div className="bg-surface-container-low p-3 rounded-xl">
                <span className="text-xs text-on-surface-variant">Arrivée prévue</span>
                <div className="font-bold text-primary mt-1">{formatTime(selectedTrip?.expectedArrivalTime)}</div>
              </div>
            </div>

            <div className="px-4 py-3 text-xs text-on-surface-variant bg-surface-container-low/40">
              {selectedBus?.currentLocation?.latitude != null && selectedBus?.currentLocation?.longitude != null
                ? `GPS : ${Number(selectedBus.currentLocation.latitude).toFixed(5)}, ${Number(selectedBus.currentLocation.longitude).toFixed(5)}`
                : "Aucune position GPS enregistrée pour ce bus."}
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-sm">Trajets disponibles</span>
                <span className="text-xs text-primary">{visibleTrips.length}</span>
              </div>
              {visibleTrips.slice(0, 12).map((trip) => (
                <button key={trip._id} onClick={() => trip.bus?._id && setSelectedBusId(trip.bus._id)} className={`w-full text-left p-3 rounded-xl border transition-colors ${selectedTrip?._id === trip._id ? "border-primary bg-primary-fixed/30" : "border-outline-variant/30 hover:bg-surface-container-low"}`}>
                  <div className="flex items-center justify-between gap-2">
                    <strong className="text-sm">{trip.line?.code || "Ligne"}</strong>
                    <span className="text-xs text-on-surface-variant">{formatTime(trip.departureTime)}</span>
                  </div>
                  <p className="text-xs text-on-surface-variant mt-1">{getBusName(trip.bus)} · {trip.status === "delayed" ? "Retard" : trip.status === "in_progress" ? "En cours" : "À venir"}</p>
                </button>
              ))}
              {!loading && visibleTrips.length === 0 && <p className="text-sm text-on-surface-variant">Aucun trajet pour ce filtre.</p>}

              <div className="pt-3 border-t border-outline-variant/30">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-semibold text-sm">Arrêts de la ligne</span>
                  <span className="text-xs text-primary">{selectedLine?.stops?.length || 0}</span>
                </div>
                {(selectedLine?.stops || []).map((stop, index) => (
                  <button key={stop._id || `${stop.name}-${index}`} onClick={() => setSelectedStop(stop)} className="w-full flex items-center gap-3 text-left py-2 hover:bg-surface-container-low rounded-lg px-2">
                    <span className="w-6 h-6 rounded-full bg-primary text-white flex items-center justify-center text-xs">{index + 1}</span>
                    <span className="text-sm">{stop.name}</span>
                  </button>
                ))}
                {!selectedLine && <p className="text-xs text-on-surface-variant">Choisissez une ligne pour afficher ses arrêts.</p>}
              </div>
            </div>
            {selectedStop && (
              <div className="p-4 bg-primary-fixed/40 border-t border-primary/10">
                <div className="flex justify-between gap-2"><strong className="text-sm">{selectedStop.name}</strong><button onClick={() => setSelectedStop(null)} aria-label="Fermer">×</button></div>
                <p className="text-xs text-on-surface-variant mt-1">{selectedStop.address || "Adresse non renseignée"}</p>
                {selectedStop.location && <p className="text-xs text-on-surface-variant">GPS : {selectedStop.location.latitude}, {selectedStop.location.longitude}</p>}
              </div>
            )}
          </div>
        </aside>
      </main>

      <section className="w-full bg-surface-container py-space-lg">
        <div className="max-w-7xl mx-auto px-margin">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-space-md">
            <div className="bg-surface-container-lowest p-space-md rounded-2xl shadow-sm flex items-center gap-space-md">
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary"><span className="material-symbols-outlined text-[26px]">directions_bus</span></div>
              <div><div className="text-xs text-on-surface-variant uppercase">Bus en service</div><div className="text-2xl text-primary font-bold">{stats.activeBuses}</div><div className="text-xs text-on-surface-variant">Selon la base de données</div></div>
            </div>
            <div className="bg-surface-container-lowest p-space-md rounded-2xl shadow-sm flex items-center gap-space-md">
              <div className="w-12 h-12 rounded-xl bg-secondary/10 flex items-center justify-center text-secondary"><span className="material-symbols-outlined text-[26px]">alt_route</span></div>
              <div><div className="text-xs text-on-surface-variant uppercase">Lignes actives</div><div className="text-2xl font-bold">{stats.activeLines}</div><div className="text-xs text-on-surface-variant">Lignes publiques</div></div>
            </div>
            <div className="bg-surface-container-lowest p-space-md rounded-2xl shadow-sm flex items-center gap-space-md">
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary"><span className="material-symbols-outlined text-[26px]">schedule</span></div>
              <div><div className="text-xs text-on-surface-variant uppercase">Départs à venir</div><div className="text-2xl font-bold">{stats.upcomingDepartures}</div><div className="text-xs text-on-surface-variant">Trajets programmés</div></div>
            </div>
            <div className="bg-surface-container-lowest p-space-md rounded-2xl shadow-sm flex items-center gap-space-md">
              <div className="w-12 h-12 rounded-xl bg-secondary/10 flex items-center justify-center text-secondary"><span className="material-symbols-outlined text-[26px]">report_problem</span></div>
              <div><div className="text-xs text-on-surface-variant uppercase">Alertes retard</div><div className="text-2xl font-bold">{stats.alerts}</div><div className="text-xs text-on-surface-variant">Trajets signalés en retard</div></div>
            </div>
          </div>
          <div className="mt-space-lg bg-surface-container-low rounded-2xl p-space-md flex flex-col md:flex-row items-start md:items-center justify-between gap-space-md">
            <div><span className="font-title-md text-on-surface font-semibold">Réseau TUN_MOVE</span><p className="text-sm text-on-surface-variant">Les informations affichées proviennent de l'API publique et sont actualisées automatiquement toutes les 30 secondes.</p></div>
            <button onClick={loadData} className="px-4 py-2 rounded-lg bg-primary text-white hover:opacity-90">Actualiser les données</button>
          </div>
        </div>
      </section>

      <footer className="w-full bg-surface-container-low py-space-xl">
        <div className="max-w-7xl mx-auto px-margin grid grid-cols-1 md:grid-cols-3 gap-space-lg">
          <div><div className="font-headline-sm text-primary mb-space-sm">Smart TUN_MOVE</div><p className="text-sm text-on-surface-variant">Plateforme de mobilité et de transport public par bus.</p></div>
          <div><h4 className="font-title-md text-on-surface mb-space-sm">Réseau</h4><ul className="space-y-space-xs"><li><Link className="text-sm text-on-surface-variant hover:text-primary" to="/map">Carte des bus</Link></li><li><Link className="text-sm text-on-surface-variant hover:text-primary" to="/lines">Lignes et horaires</Link></li></ul></div>
          <div><h4 className="font-title-md text-on-surface mb-space-sm">TUN_MOVE</h4><p className="text-sm text-on-surface-variant">Informations du réseau de transport public.</p></div>
        </div>
        <div className="max-w-7xl mx-auto px-margin mt-space-lg pt-space-md text-center text-xs text-on-surface-variant">© 2026 Smart TUN_MOVE</div>
      </footer>
    </div>
  );
}
