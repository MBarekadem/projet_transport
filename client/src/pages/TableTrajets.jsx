import { useState } from "react";
import { card, input } from "./Layout";

const getId = (x) => (x ? String(x._id || x.id || x) : "");
const full = (value, list) =>
  list.find((item) => getId(item) === getId(value)) || value;
const format = (date) =>
  date
    ? new Date(date).toLocaleString("fr-FR", { dateStyle: "short", timeStyle: "short" })
    : "-";
// Date locale au format AAAA-MM-JJ, comme <input type="date">
const dayKey = (date) => (date ? new Date(date).toLocaleDateString("en-CA") : "");

const EMPTY = { search: "", line: "", status: "", date: "" };

const STYLES = `
  @keyframes tt-in { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: none; } }
  @keyframes tt-pulse { 50% { opacity: .35; } }
  .tt-card { animation: tt-in .35s ease-out both; }
  .tt-row { animation: tt-in .4s ease-out both; transition: background-color .2s, box-shadow .2s; }
  .tt-row:hover { background-color: rgba(16,185,129,.09); box-shadow: inset 4px 0 0 #047857; }
  .tt-field { transition: box-shadow .2s, transform .2s; }
  .tt-field:focus { transform: translateY(-2px); box-shadow: 0 0 0 3px rgba(4,120,87,.3); }
  .tt-btn { transition: transform .15s, background-color .2s; }
  .tt-btn:hover:not(:disabled) { transform: translateY(-2px); }
  .tt-btn:active:not(:disabled) { transform: scale(.96); }
  .tt-dot { animation: tt-pulse 1.6s ease-in-out infinite; }
  .tt-select { position: relative; }
  .tt-select select { appearance: none; -webkit-appearance: none; width: 100%; cursor: pointer;
    padding: 11px 40px 11px 14px; border: 1.5px solid #d1d5db; border-radius: 14px;
    background: linear-gradient(180deg, #fff, #f0fdf4); color: #064e3b; font-size: 14px; font-weight: 600;
    text-overflow: ellipsis; outline: none; transition: border-color .2s, box-shadow .2s; }
  .tt-select select:hover { border-color: #10b981; box-shadow: 0 4px 12px rgba(4,120,87,.15); }
  .tt-select select:focus { border-color: #047857; box-shadow: 0 0 0 4px rgba(16,185,129,.25); }
  .tt-select::after { content: ""; position: absolute; right: 16px; top: 50%; width: 8px; height: 8px;
    border: solid #047857; border-width: 0 2px 2px 0; pointer-events: none;
    transform: translateY(-70%) rotate(45deg); transition: transform .25s; }
  .tt-select:focus-within::after { transform: translateY(-30%) rotate(225deg); }
  .tt-select option { background: #fff; color: #111827; font-weight: 400; }
  @media (prefers-reduced-motion: reduce) {
    .tt-select select, .tt-select::after { transition: none; }
    .tt-card, .tt-row, .tt-dot { animation: none; }
    .tt-field, .tt-btn, .tt-row { transition: none; }
  }
`;

export default function TableTrajets({ trips, lines, buses, drivers, onEdit,onSuspend ,onDelete }) {
  const [filters, setFilters] = useState(EMPTY);
  const update = (key) => (e) =>
    setFilters((current) => ({ ...current, [key]: e.target.value }));

  const rows = trips.map((trip) => {
    const line = full(trip.line, lines);
    const bus = full(trip.bus, buses);
    const driver = full(trip.driver, drivers);
   return {
  id: getId(trip),
  original: trip,
  lineId: getId(trip.line),
  line: line?.code ? `${line.code} — ${line.name}` : "-",
  bus: bus?.registrationNumber || "-",
  driver:
    `${driver?.prenom || ""} ${driver?.nom || ""}`.trim() ||
    driver?.email || "-",
  departure: trip.departureTime,
  arrival: trip.expectedArrivalTime,
  status: trip.status || "-",
};
  });

  const statuses = [...new Set(rows.map((r) => r.status))];
  const search = filters.search.trim().toLowerCase();

  const visible = rows
    .filter((r) =>
      (!search || `${r.line} ${r.bus} ${r.driver}`.toLowerCase().includes(search)) &&
      (!filters.line || r.lineId === filters.line) &&
      (!filters.status || r.status === filters.status) &&
      (!filters.date || dayKey(r.departure) === filters.date))
    .sort((a, b) => new Date(a.departure) - new Date(b.departure));

  // Change à chaque filtrage pour rejouer l'animation des lignes
  const animationKey = Object.values(filters).join("|");
  const filtered = Object.values(filters).some(Boolean);
  const field = `${input} tt-field`;

  return (
    <div className={`${card} tt-card space-y-space-md`}>
      <style>{STYLES}</style>

      <h2 className="font-title-md text-title-md">
        Trajets affectés ({visible.length} sur {trips.length})
      </h2>

      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
        <input className={field} type="search" aria-label="Rechercher"
          placeholder="Ligne, bus, chauffeur..."
          value={filters.search} onChange={update("search")} />

        <div className="tt-select">
          <select aria-label="Filtrer par ligne"
            value={filters.line} onChange={update("line")}>
            <option value="">Toutes les lignes</option>
            {lines.map((l) => (
              <option key={getId(l)} value={getId(l)}>{l.code} — {l.name}</option>
            ))}
          </select>
        </div>

        <div className="tt-select">
          <select aria-label="Filtrer par statut"
            value={filters.status} onChange={update("status")}>
            <option value="">Tous les statuts</option>
            {statuses.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>

        <input className={field} type="date" aria-label="Filtrer par date de départ"
          value={filters.date} onChange={update("date")} />

        <button type="button" disabled={!filtered}
          onClick={() => setFilters(EMPTY)}
          className="tt-btn rounded-xl border px-4 py-2 text-sm font-semibold disabled:opacity-40">
          Réinitialiser
        </button>
      </div>

      {visible.length === 0 ? (
        <p className="tt-card text-sm text-secondary">
          {filtered
            ? "Aucun trajet ne correspond. Modifiez ou réinitialisez les filtres."
            : "Aucun trajet affecté."}
        </p>
      ) : (
        <div className="overflow-x-auto rounded-xl border">
          <table className="w-full whitespace-nowrap text-sm">
            <thead className="bg-surface-secondary">
  <tr>
    {[
      "Ligne",
      "Bus",
      "Chauffeur",
      "Départ",
      "Arrivée prévue",
      "Statut",
      "Actions"
    ].map((h) => (
      <th key={h} className="p-3 text-left">
        {h}
      </th>
    ))}
  </tr>
</thead>
            <tbody key={animationKey}>
              {visible.map((r, index) => (
                <tr key={r.id} className="tt-row border-t"
                  style={{ animationDelay: `${Math.min(index, 12) * 50}ms` }}>
                  <td className="p-3 font-semibold">{r.line}</td>
                  <td className="p-3">{r.bus}</td>
                  <td className="p-3">{r.driver}</td>
                  <td className="p-3">{format(r.departure)}</td>
                  <td className="p-3">{format(r.arrival)}</td>
                  <td className="p-3">
                    <span className="inline-flex items-center gap-2 rounded-full bg-emerald-100 px-3 py-1 text-xs text-emerald-800">
                      <span className="tt-dot h-2 w-2 rounded-full bg-emerald-600" />
                      {r.status}
                    </span>
                  </td>
                  <td className="p-3">
  <div className="flex items-center gap-2">

    {/* Modifier */}
    <button
      type="button"
      title="Modifier le trajet"
      onClick={() => onEdit?.(r.original)}
      className="tt-btn rounded-lg bg-blue-100 px-3 py-2
                 text-xs font-semibold text-blue-700
                 hover:bg-blue-200"
    >
      Modifier
    </button>

    {/* Suspendre / Réactiver */}
    {r.status === "cancelled" ? (
      <button
        type="button"
        title="Réactiver le trajet"
        onClick={() => onSuspend?.(r.original)}
        className="tt-btn rounded-lg bg-emerald-100 px-3 py-2
                   text-xs font-semibold text-emerald-700
                   hover:bg-emerald-200"
      >
        Réactiver
      </button>
    ) : (
      <button
        type="button"
        title="Suspendre le trajet"
        disabled={["completed", "in_progress", "delayed"].includes(r.status)}
        onClick={() => onSuspend?.(r.original)}
        className="tt-btn rounded-lg bg-amber-100 px-3 py-2
                   text-xs font-semibold text-amber-700
                   hover:bg-amber-200 disabled:cursor-not-allowed
                   disabled:opacity-40"
      >
        Suspendre
      </button>
    )}

    {/* Supprimer */}
    <button
      type="button"
      title="Supprimer le trajet"
      onClick={() => onDelete?.(r.original)}
      className="tt-btn rounded-lg bg-red-100 px-3 py-2
                 text-xs font-semibold text-red-700
                 hover:bg-red-200"
    >
      Supprimer
    </button>

  </div>
</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}