  import { useEffect, useMemo, useState } from "react";
  import { Link } from "react-router-dom";
  import logo from "../assets/logo.png";
  import HorairesVoyages from "./HorairesVoyages";
  import imprimerHoraires from "./imprimerHoraires";
  import RechercheTrajet from "./RechercheTrajet";

  const API_BASE = (import.meta.env.VITE_API_URL || "http://localhost:5000").replace(/\/$/, "");
  const HOME_URL = `${API_BASE}/api/public/home`;

  const DAY_TABS = [
    { key: "weekday", label: "Jours ouvrables", values: [1, 2, 3, 4, 5] },
    { key: "saturday", label: "Samedi", values: [6] },
    { key: "sunday", label: "Dimanche", values: [0] },
  ];
  function idOf(value) {
    if (!value) return "";
    return typeof value === "string" ? value : value._id || value.id || "";
  }

  function lineName(line) {
    if (!line) return "Ligne inconnue";
    return [line.code, line.name].filter(Boolean).join(" — ") || "Ligne";
  }

  function stopName(stop) {
    if (!stop) return "Arrêt non renseigné";
    return typeof stop === "string" ? stop : stop.name || stop.address || "Arrêt";
  }

  function formatTime(value) {
    if (!value) return "—";
    if (/^\d{1,2}:\d{2}$/.test(String(value))) return value;
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return String(value);
    return date.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
  }

  function getDepartureTimes(schedule) {
    return (schedule?.departures || [])
      .map((d) => d.stopTimes?.[0]?.departureTime)
      .filter(Boolean);
  }
  function scheduleMatchesDay(schedule, tab) {
    return (schedule?.daysOfWeek || []).some((day) => tab.values.includes(day));
  }

  function statusLabel(status) {
    if (status === "delayed") return "En retard";
    if (status === "in_progress") return "En circulation";
    if (status === "scheduled") return "Programmé";
    if (status === "completed") return "Terminé";
    if (status === "cancelled") return "Annulé";
    return status || "Non renseigné";
  }

  export default function Lignes() {
    const [data, setData] = useState({ lines: [], schedules: [], trips: [], stats: {} });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");
    const [selectedLineId, setSelectedLineId] = useState("");
    const [activeDay, setActiveDay] = useState("weekday");
    const [refreshing, setRefreshing] = useState(false);

    const loadData = async (quiet = false) => {
      if (!quiet) setLoading(true);
      setError("");
      try {
        const response = await fetch(HOME_URL);
        if (!response.ok) throw new Error(`Erreur serveur (${response.status})`);
        const result = await response.json();
        setData({
          lines: Array.isArray(result.lines) ? result.lines : [],
          schedules: Array.isArray(result.schedules) ? result.schedules : [],
          trips: Array.isArray(result.trips) ? result.trips : [],
          stats: result.stats || {},
        });
        setSelectedLineId((current) => current || idOf(result.lines?.[0]));
      } catch (err) {
        setError(err.message || "Impossible de charger les lignes.");
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    };

    useEffect(() => {
      loadData();
      const interval = setInterval(() => loadData(true), 30000);
      return () => clearInterval(interval);
    }, []);

    const filteredLines = useMemo(() => {
      const query = search.trim().toLowerCase();
      if (!query) return data.lines;
      return data.lines.filter((line) => {
        const stops = (line.stops || []).map(stopName).join(" ");
        return `${line.code || ""} ${line.name || ""} ${line.origin || ""} ${line.destination || ""} ${stops}`
          .toLowerCase()
          .includes(query);
      });
    }, [data.lines, search]);

    const selectedLine = useMemo(
      () => data.lines.find((line) => idOf(line) === selectedLineId) || filteredLines[0] || data.lines[0] || null,
      [data.lines, filteredLines, selectedLineId]
    );

    const selectedSchedules = useMemo(() => {
      if (!selectedLine) return [];
      return data.schedules.filter((schedule) => idOf(schedule.line) === idOf(selectedLine));
    }, [data.schedules, selectedLine]);

    const daySchedules = useMemo(
      () => selectedSchedules.filter((schedule) => scheduleMatchesDay(schedule, DAY_TABS.find((tab) => tab.key === activeDay))),
      [selectedSchedules, activeDay]
    );

    const lineTrips = useMemo(() => {
      if (!selectedLine) return [];
      return data.trips
        .filter((trip) => idOf(trip.line) === idOf(selectedLine))
        .sort((a, b) => new Date(a.departureTime) - new Date(b.departureTime));
    }, [data.trips, selectedLine]);

    const routeStops = selectedLine?.stops || [];
    const firstDeparture = lineTrips.find((trip) => trip.status === "scheduled")?.departureTime;
    const nextDepartures = lineTrips.filter((trip) => ["scheduled", "in_progress", "delayed"].includes(trip.status)).slice(0, 8);
    const scheduleTimes = [...new Set(daySchedules.flatMap(getDepartureTimes))].sort();

    const handleRefresh = () => {
      setRefreshing(true);
      loadData(true);
    };

    return (
      <div className="min-h-screen flex flex-col bg-surface text-on-surface font-body-md antialiased">
        <header className="fixed top-0 z-50 w-full bg-surface/90 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)]">
          <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-4 px-6">
            <Link to="/" className="flex items-center gap-3">
              <img alt="Smart TUN_MOVE" className="h-12 w-24 object-contain" src={logo} />
              <span className="font-headline-sm text-primary tracking-tight">Kari Win ?</span>
            </Link>
            <nav className="hidden items-center gap-6 lg:flex">
              <Link className="text-on-surface-variant hover:text-primary" to="/">Accueil</Link>
              <Link className="text-on-surface-variant hover:text-primary" to="/map">live map</Link>
              <Link className="rounded-lg bg-primary-fixed px-3 py-1.5 text-on-primary-fixed" to="/lines">Lignes & horaires</Link>
              <Link className="text-on-surface-variant hover:text-primary" to="/ticker">Digital Tickets</Link>
            </nav>
            <Link className="rounded-lg bg-primary px-4 py-2 text-on-primary hover:opacity-90" to="/sign_in">Connexion</Link>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 space-y-8 px-6 pb-12 pt-28">
          <section className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-3xl space-y-3">
              <div className="inline-flex items-center gap-2 rounded-full bg-primary-fixed px-3 py-1 text-on-primary-fixed-variant">
                <span className="h-2 w-2 animate-pulse rounded-full bg-primary" />
                Réseau de transport public • Données du réseau
              </div>
              <h1 className="text-3xl font-semibold text-on-surface md:text-4xl">Lignes et horaires</h1>
              <p className="text-on-surface-variant">
                Consultez les lignes actives, leurs arrêts et les départs disponibles.
                Les informations sont chargées depuis le serveur et actualisées automatiquement.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <div className="rounded-xl bg-surface-container-lowest px-4 py-3 shadow-sm">
                <div className="text-sm text-on-surface-variant">Lignes actives</div>
                <div className="text-2xl font-semibold text-primary">{data.stats.activeLines ?? data.lines.length}</div>
              </div>
              <div className="rounded-xl bg-surface-container-lowest px-4 py-3 shadow-sm">
                <div className="text-sm text-on-surface-variant">Départs programmés</div>
                <div className="text-2xl font-semibold text-primary">{data.stats.upcomingDepartures ?? data.trips.filter((trip) => trip.status === "scheduled").length}</div>
              </div>
              <button onClick={handleRefresh} disabled={refreshing || loading} className="rounded-lg border border-outline-variant px-4 py-3 text-sm font-medium hover:bg-surface-container disabled:opacity-50">
                {refreshing ? "Actualisation..." : "Actualiser"}
              </button>
            </div>
          </section>

          {error && (
            <div className="flex flex-col gap-3 rounded-xl border border-red-300 bg-red-50 p-4 text-red-800 sm:flex-row sm:items-center sm:justify-between">
              <span>{error} Vérifiez que le backend est démarré et que /api/public/home est accessible.</span>
              <button onClick={() => loadData()} className="rounded-lg border border-red-300 px-3 py-2">Réessayer</button>
            </div>
          )}

          <section className="flex flex-col items-stretch justify-between gap-4 rounded-xl bg-surface-container-lowest p-4 shadow-sm lg:flex-row lg:items-center">
       
            <div className="relative w-full max-w-xl">
              
              <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-on-surface-variant">search</span>
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                className="w-full rounded-lg border border-outline-variant bg-surface-container-low py-3 pl-11 pr-4 text-on-surface outline-none focus:border-primary"
                placeholder="Rechercher par code, nom, origine, destination ou arrêt..."
              />

            </div>
   
            <div className="text-sm text-on-surface-variant">
              {loading ? "Chargement des lignes..." : `${filteredLines.length} ligne(s) trouvée(s)`}
            </div>
                          <RechercheTrajet
  lines={data.lines}
  schedules={data.schedules}
  onSelect={(id) => {
    setSelectedLineId(id);
    setSearch("");
  }}
/>
          </section>

          <section className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
            <aside className="space-y-3 lg:col-span-4">
              <div className="flex items-center justify-between px-1">
                <h2 className="text-xl font-semibold">Toutes les lignes</h2>
                <span className="text-sm text-on-surface-variant">{data.lines.length} au total</span>
              </div>
              {loading && data.lines.length === 0 ? (
                <div className="rounded-xl bg-surface-container-lowest p-6 text-on-surface-variant">Chargement...</div>
              ) : filteredLines.length === 0 ? (
                <div className="rounded-xl bg-surface-container-lowest p-6 text-on-surface-variant">
                  {data.lines.length === 0 ? "Aucune ligne active n'est disponible." : "Aucun résultat pour cette recherche."}
                </div>
              ) : (
                filteredLines.map((line, index) => {
                  const selected = idOf(line) === idOf(selectedLine);
                  return (
                    <button
                      key={idOf(line) || line.code || index}
                      onClick={() => setSelectedLineId(idOf(line))}
                      className={`w-full rounded-xl border-2 bg-surface-container-lowest p-4 text-left shadow-sm transition ${selected ? "border-primary" : "border-transparent hover:border-outline-variant"}`}
                    >
                      <div className="flex items-start gap-3">
                        <span className={`rounded-lg px-3 py-2 text-lg font-bold ${selected ? "bg-primary text-on-primary" : "bg-primary-container text-on-primary"}`}>
                          {line.code || `L${index + 1}`}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="font-semibold text-on-surface">{line.name || `${line.origin || "Départ"} – ${line.destination || "Destination"}`}</div>
                          <div className="mt-1 text-sm text-on-surface-variant">{line.origin || stopName(line.stops?.[0])} → {line.destination || stopName(line.stops?.[line.stops.length - 1])}</div>
                          <div className="mt-2 text-xs text-on-surface-variant">{(line.stops || []).length} arrêt(s)</div>
                        </div>
                        <span className={`mt-1 h-2.5 w-2.5 shrink-0 rounded-full ${line.isActive === false ? "bg-gray-400" : "bg-green-500"}`} />
                      </div>
                    </button>
                  );
                })
              )}
            </aside>

            <div className="space-y-7 rounded-xl bg-surface-container-lowest p-5 shadow-sm md:p-8 lg:col-span-8">
              {!selectedLine ? (
                <div className="py-12 text-center text-on-surface-variant">Sélectionnez une ligne pour afficher ses détails.</div>
              ) : (
                <>
                  <div className="flex flex-col justify-between gap-4 border-b border-outline-variant/50 pb-6 sm:flex-row sm:items-start">
                    <div className="space-y-2">
                      <div className="inline-flex items-center gap-2">
                        <span className="rounded-lg bg-primary px-3 py-1.5 text-lg font-bold text-on-primary">{selectedLine.code || "Ligne"}</span>
                        <span className="rounded-full bg-primary-fixed px-3 py-1 text-xs font-medium text-on-primary-fixed-variant">
                          {selectedLine.isActive === false ? "Inactive" : "Active"}
                        </span>
                      </div>
                      <h2 className="text-2xl font-semibold">{selectedLine.name || `${selectedLine.origin} – ${selectedLine.destination}`}</h2>
                      <p className="text-on-surface-variant">{selectedLine.origin || stopName(routeStops[0])} ↔ {selectedLine.destination || stopName(routeStops[routeStops.length - 1])}</p>
                    </div>
                    <button onClick={() => imprimerHoraires(selectedLine, selectedSchedules)} className="shrink-0 rounded-lg bg-surface-container-low px-4 py-2.5 font-medium text-primary hover:bg-surface-container">
                      <span className="material-symbols-outlined mr-2 align-middle text-lg">print</span>
                      Imprimer les horaires
                    </button>
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-3">
                      <h3 className="text-lg font-semibold">Parcours et arrêts</h3>
                      <span className="text-sm text-on-surface-variant">{routeStops.length} arrêt(s)</span>
                    </div>
                    {routeStops.length ? (
                      <div className="overflow-x-auto rounded-xl bg-surface-container-low p-5">
                        <div className="flex min-w-max items-start">
                          {routeStops.map((stop, index) => (
                            <div key={idOf(stop) || `${stopName(stop)}-${index}`} className="relative flex w-36 flex-col items-center px-2 text-center">
                              {index < routeStops.length - 1 && <div className="absolute left-1/2 top-3.5 h-0.5 w-full bg-primary/40" />}
                              <div className={`relative z-10 flex h-7 w-7 items-center justify-center rounded-full border-2 ${index === 0 || index === routeStops.length - 1 ? "border-primary bg-primary text-on-primary" : "border-primary bg-surface-container-lowest"}`}>
                                {index === 0 || index === routeStops.length - 1 ? <span className="h-2 w-2 rounded-full bg-current" /> : <span className="h-2 w-2 rounded-full bg-primary" />}
                              </div>
                              <span className="mt-3 text-sm font-medium text-on-surface">{stopName(stop)}</span>
                              {stop?.address && <span className="mt-1 text-xs text-on-surface-variant">{stop.address}</span>}
                            </div>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <div className="rounded-xl bg-surface-container-low p-5 text-on-surface-variant">Les arrêts de cette ligne ne sont pas encore renseignés.</div>
                    )}
                  </div>

                  <div className="space-y-4">
                    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                      <h3 className="text-lg font-semibold">Horaires et départs</h3>
                      <div className="inline-flex flex-wrap gap-1 rounded-lg bg-surface-container-low p-1" role="tablist">
                        {DAY_TABS.map((tab) => (
                          <button key={tab.key} type="button" role="tab" aria-selected={activeDay === tab.key} onClick={() => setActiveDay(tab.key)}
                            className={`rounded-lg px-3 py-2 text-sm transition ${activeDay === tab.key ? "bg-surface-container-lowest font-semibold text-primary shadow-sm" : "text-on-surface-variant hover:text-on-surface"}`}>
                            {tab.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {selectedSchedules.length > 0 && (
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                        <div className="rounded-xl bg-surface-container-low p-4">
                          <div className="text-sm text-on-surface-variant">Premier horaire connu</div>
                          <div className="mt-1 text-xl font-semibold">{scheduleTimes[0] || "—"}</div>
                        </div>
                        <div className="rounded-xl bg-surface-container-low p-4">
                          <div className="text-sm text-on-surface-variant">Horaires enregistrés</div>
                          <div className="mt-1 text-xl font-semibold text-primary">{scheduleTimes.length}</div>
                        </div>
                        <div className="rounded-xl bg-surface-container-low p-4">
                          <div className="text-sm text-on-surface-variant">Dernier horaire connu</div>
                          <div className="mt-1 text-xl font-semibold">{scheduleTimes[scheduleTimes.length - 1] || "—"}</div>
                        </div>
                      </div>
                    )}

                  <HorairesVoyages schedules={daySchedules} stops={routeStops} />

                    <div className="overflow-hidden rounded-xl border border-outline-variant/60">
                      <div className="border-b border-outline-variant/50 bg-surface-container-low px-4 py-3 font-semibold">Départs issus des trajets</div>
                      {nextDepartures.length ? (
                        <div className="overflow-x-auto">
                          <table className="w-full min-w-[560px] text-left">
                            <thead className="bg-surface-container-low/70 text-sm text-on-surface-variant">
                              <tr>
                                <th className="px-4 py-3 font-medium">Départ</th>
                                <th className="px-4 py-3 font-medium">Bus</th>
                                <th className="px-4 py-3 font-medium">Destination</th>
                                <th className="px-4 py-3 text-right font-medium">État</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-outline-variant/40">
                              {nextDepartures.map((trip) => (
                                <tr key={idOf(trip) || trip.departureTime}>
                                  <td className="px-4 py-3 font-semibold">{formatTime(trip.departureTime)}</td>
                                  <td className="px-4 py-3 text-on-surface-variant">{trip.bus?.label || trip.bus?.registrationNumber || "Non affecté"}</td>
                                  <td className="px-4 py-3">{selectedLine.destination || stopName(routeStops[routeStops.length - 1])}</td>
                                  <td className="px-4 py-3 text-right">
                                    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${trip.status === "delayed" ? "bg-red-100 text-red-700" : trip.status === "in_progress" ? "bg-green-100 text-green-700" : "bg-primary-fixed text-on-primary-fixed-variant"}`}>
                                      {statusLabel(trip.status)}
                                    </span>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      ) : (
                        <p className="p-4 text-sm text-on-surface-variant">Aucun départ programmé n'est disponible pour cette ligne dans les données actuelles.</p>
                      )}
                    </div>
                    {selectedSchedules.length === 0 && lineTrips.length === 0 && (
                      <p className="rounded-xl bg-surface-container-low p-4 text-sm text-on-surface-variant">
                        Aucun horaire ni trajet n'est encore associé à cette ligne. Les arrêts et les informations générales restent affichés.
                      </p>
                    )}
                  </div>
                </>
              )}
            </div>
          </section>
        </main>

        <footer className="mt-12 w-full bg-surface-container-low">
          <div className="mx-auto flex w-full max-w-7xl flex-col items-center justify-between gap-4 px-6 py-8 md:flex-row">
            <div className="flex flex-col items-center gap-2 sm:flex-row sm:gap-4">
              <span className="text-xl font-semibold text-primary">Smart TUN_MOVE</span>
              <span className="text-sm text-on-surface-variant">© 2026 Smart TUN_MOVE. Tous droits réservés.</span>
            </div>
            <div className="flex flex-wrap justify-center gap-5 text-sm text-on-surface-variant">
              <Link to="/map" className="hover:text-primary">Carte</Link>
              <Link to="/ticker" className="hover:text-primary">Billets</Link>
              <Link to="/sign_in" className="hover:text-primary">Espace chauffeur</Link>
            </div>
          </div>
        </footer>
      </div>
    );
  }
