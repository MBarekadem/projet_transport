import { useState } from "react";

const getId = (x) => (x ? String(x._id || x.id || x) : "");
const norm = (v) => String(v || "").trim().toLowerCase();
const field = "w-full rounded-lg border border-outline-variant bg-surface-container-low px-4 py-3 text-on-surface outline-none focus:border-primary";

// Prochain voyage d'aujourd'hui entre deux arrêts d'une ligne (heure de Tunis)
function prochain(schedules, line, direction, from, to) {
  const zone = { timeZone: "Africa/Tunis" };
  const now = new Date();
  const time = now.toLocaleTimeString("en-GB", zone).slice(0, 5);
  const day = new Date(`${now.toLocaleDateString("en-CA", zone)}T12:00:00Z`).getUTCDay();

  return schedules
    .filter((s) => getId(s.line) === getId(line) && s.direction === direction && s.daysOfWeek?.includes(day))
    .flatMap((s) => s.departures || [])
    .map((d) => ({
      start: d.stopTimes?.find((t) => getId(t.stop) === getId(from))?.departureTime,
      end: d.stopTimes?.find((t) => getId(t.stop) === getId(to))?.arrivalTime,
    }))
    .filter((v) => v.start && v.start >= time)
    .sort((a, b) => a.start.localeCompare(b.start))[0];
}

export default function RechercheTrajet({ lines, schedules, onSelect }) {
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  const names = [...new Set(lines.flatMap((l) => (l.stops || []).map((s) => s.name)))]
    .filter(Boolean)
    .sort((a, b) => a.localeCompare(b));
  const find = (line, name) => line.stops?.find((s) => norm(s.name) === norm(name));
  const exists = (name) => names.some((n) => norm(n) === norm(name));
  const ready = exists(from) && exists(to) && norm(from) !== norm(to);
const message = (value, label) => {
  if (!value.trim() || exists(value)) return null;
  const partiel = names.some((n) => norm(n).includes(norm(value)));
  return partiel
    ? `${label} : choisissez un arrêt dans la liste.`
    : `${label} : l'arrêt « ${value.trim()} » n'existe pas.`;
};
const erreurs = [message(from, "Départ"), message(to, "Arrivée")].filter(Boolean);
  // Lignes directes : la ligne passe par les deux arrêts
  const direct = !ready ? [] : lines.flatMap((line) => {
    const a = find(line, from);
    const b = find(line, to);
    if (!a || !b) return [];
    const i = line.stops.indexOf(a);
    const j = line.stops.indexOf(b);
    const direction = i < j ? "aller" : "retour";
    return [{ line, direction, count: Math.abs(j - i), next: prochain(schedules, line, direction, a, b) }];
  }).sort((x, y) => (x.next?.start || "99").localeCompare(y.next?.start || "99") || x.count - y.count);

  // Sinon : une correspondance entre deux lignes
  const transfers = !ready || direct.length ? [] : lines
    .filter((a) => find(a, from))
    .flatMap((a) => lines
      .filter((b) => b !== a && find(b, to))
      .flatMap((b) => {
        const change = a.stops.find((s) => find(b, s.name));
        return change ? [{ a, b, change: change.name }] : [];
      }))
    .slice(0, 4);

  return (
    <section className="space-y-4 rounded-xl bg-surface-container-lowest p-5 shadow-sm">
      <h2 className="text-xl font-semibold">Trouver votre ligne</h2>

      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <input className={field} list="arrets" aria-label="Arrêt de départ" placeholder="Arrêt de départ"
          value={from} onChange={(e) => setFrom(e.target.value)} />
        <button type="button" title="Inverser" onClick={() => { setFrom(to); setTo(from); }}
          className="self-center rounded-full bg-primary p-2 text-on-primary transition hover:rotate-180">
          <span className="material-symbols-outlined">swap_horiz</span>
        </button>
        <input className={field} list="arrets" aria-label="Arrêt d'arrivée" placeholder="Arrêt d'arrivée"
          value={to} onChange={(e) => setTo(e.target.value)} />
        <datalist id="arrets">{names.map((n) => <option key={n} value={n} />)}</datalist>
      </div>
{erreurs.map((erreur) => (
  <p key={erreur} role="alert" className="rounded-lg border border-red-300 bg-red-50 p-3 text-sm text-red-700">
    {erreur}
  </p>
))}
      {from && to && norm(from) === norm(to) && <p className="text-sm">Choisissez deux arrêts différents.</p>}

      {direct.map(({ line, direction, count, next }, index) => (
        <div key={getId(line)} className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border-2 p-4 ${index === 0 ? "border-primary" : "border-outline-variant/60"}`}>
          <div>
            <span className="mr-2 rounded-lg bg-primary px-3 py-1 font-bold text-on-primary">{line.code}</span>
            <span className="font-semibold">{line.name}</span>
            {index === 0 && <span className="ml-2 rounded-full bg-primary-fixed px-2 py-0.5 text-xs text-on-primary-fixed">Recommandée</span>}
            <p className="mt-2 text-sm text-on-surface-variant">
              Direction {direction} • {count} arrêt(s) •{" "}
              {next ? `Prochain départ ${next.start}, arrivée ${next.end || "—"}` : "Plus de départ aujourd'hui"}
            </p>
          </div>
          <button type="button" onClick={() => onSelect(getId(line))} className="rounded-lg bg-surface-container-low px-4 py-2 font-medium text-primary">
            Voir les horaires
          </button>
        </div>
      ))}

      {transfers.map(({ a, b, change }) => (
        <p key={`${getId(a)}-${getId(b)}`} className="rounded-xl bg-surface-container-low p-4">
          Avec correspondance : ligne <strong>{a.code}</strong> jusqu'à <strong>{change}</strong>, puis ligne <strong>{b.code}</strong>.
        </p>
      ))}

      {ready && !direct.length && !transfers.length && <p>Aucune ligne ne relie ces deux arrêts.</p>}
    </section>
  );
}
