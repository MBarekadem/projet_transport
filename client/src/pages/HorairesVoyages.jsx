const JOURS = ["Dim", "Lun", "Mar", "Mer", "Jeu", "Ven", "Sam"];
const getId = (x) => (x ? String(x._id || x.id || x) : "");

export default function HorairesVoyages({ schedules, stops }) {
  if (!schedules.length) {
    return <p className="text-sm text-on-surface-variant">Aucun voyage prévu pour ces jours.</p>;
  }

  return ["aller", "retour"].map((direction) => {
    // Tous les voyages de la direction, classés par heure de départ
    const voyages = schedules
      .filter((s) => s.direction === direction)
      .flatMap((s) => (s.departures || []).map((d) => ({ ...d, days: s.daysOfWeek || [] })))
      .sort((a, b) =>
        String(a.stopTimes?.[0]?.departureTime).localeCompare(String(b.stopTimes?.[0]?.departureTime)));

    if (!voyages.length) return null;

    const ordered = direction === "retour" ? [...stops].reverse() : stops;

    return (
      <div key={direction} className="space-y-2">
        <h4 className="font-semibold">
          {direction === "aller" ? "Aller →" : "← Retour"} ({voyages.length} voyage(s))
        </h4>

        <div className="overflow-x-auto rounded-xl border border-outline-variant/60">
          <table className="w-full whitespace-nowrap text-center text-sm">
            <thead className="bg-surface-container-low">
              <tr>
                <th rowSpan={2} className="px-4 py-2 text-left">Voyage</th>
                {ordered.map((stop) => (
                  <th key={getId(stop)} colSpan={2} className="border-l border-outline-variant/60 px-4 py-2">
                    {stop.name || "Arrêt"}
                  </th>
                ))}
              </tr>
              <tr className="text-xs text-on-surface-variant">
                {ordered.flatMap((stop) => [
                  <th key={`${getId(stop)}-a`} className="border-l border-outline-variant/60 px-3 py-1">Arrivée</th>,
                  <th key={`${getId(stop)}-d`} className="px-3 py-1">Départ</th>,
                ])}
              </tr>
            </thead>
            <tbody>
              {voyages.map((voyage, index) => (
                <tr key={voyage._id || index} className="border-t border-outline-variant/40 hover:bg-surface-container-low">
                  <td className="px-4 py-3 text-left">
                    <span className="font-semibold">Voyage {index + 1}</span>
                    <span className="block text-xs text-on-surface-variant">
                      {voyage.days.map((d) => JOURS[d]).join(", ")}
                    </span>
                  </td>
                  {ordered.flatMap((stop) => {
                    const time = voyage.stopTimes?.find((t) => getId(t.stop) === getId(stop));
                    return [
                      <td key={`${getId(stop)}-a`} className="border-l border-outline-variant/40 px-3 py-3 tabular-nums">
                        {time?.arrivalTime || "—"}
                      </td>,
                      <td key={`${getId(stop)}-d`} className="px-3 py-3 font-semibold tabular-nums">
                        {time?.departureTime || "—"}
                      </td>,
                    ];
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  });
}
