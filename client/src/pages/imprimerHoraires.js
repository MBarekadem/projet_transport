const JOURS = [
  ["Jours ouvrables", [1, 2, 3, 4, 5]],
  ["Samedi", [6]],
  ["Dimanche", [0]],
];
const NOMS = ["Dim", "Lun", "Mar", "Mer", "Jeu", "Ven", "Sam"];
const getId = (x) => (x ? String(x._id || x.id || x) : "");
const safe = (v) =>
  String(v ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

// Arrêts en lignes, voyages en colonnes (8 par tableau pour tenir sur la page)
function tableaux(voyages, stops) {
  let html = "";
  for (let start = 0; start < voyages.length; start += 8) {
    const group = voyages.slice(start, start + 8);
    html += `<table><thead><tr><th rowspan="2">Arrêt</th>${group.map((v, i) =>
      `<th colspan="2">Voyage ${start + i + 1}<small>${v.days.map((d) => NOMS[d]).join(", ")}</small></th>`).join("")}</tr>
      <tr>${group.map(() => "<th>Arr.</th><th>Dép.</th>").join("")}</tr></thead><tbody>`;
    for (const stop of stops) {
      html += `<tr><td class="stop">${safe(stop.name || "Arrêt")}</td>${group.map((v) => {
        const t = v.stopTimes?.find((x) => getId(x.stop) === getId(stop));
        return `<td>${safe(t?.arrivalTime || "—")}</td><td><b>${safe(t?.departureTime || "—")}</b></td>`;
      }).join("")}</tr>`;
    }
    html += "</tbody></table>";
  }
  return html;
}

export default function imprimerHoraires(line, schedules) {
  let content = "";

  for (const [title, days] of JOURS) {
    let section = "";
    for (const direction of ["aller", "retour"]) {
      const voyages = schedules
        .filter((s) => s.direction === direction && s.daysOfWeek?.some((d) => days.includes(d)))
        .flatMap((s) => (s.departures || []).map((d) => ({ ...d, days: s.daysOfWeek })))
        .sort((a, b) =>
          String(a.stopTimes?.[0]?.departureTime).localeCompare(String(b.stopTimes?.[0]?.departureTime)));
      if (!voyages.length) continue;
      const stops = [...(line.stops || [])];
      if (direction === "retour") stops.reverse();
      section += `<h3>${direction === "aller" ? "Aller" : "Retour"} : ${safe(stops[0]?.name)} → ${safe(stops[stops.length - 1]?.name)}</h3>${tableaux(voyages, stops)}`;
    }
    if (section) content += `<h2>${title}</h2>${section}`;
  }

  const frame = document.createElement("iframe");
  frame.style.cssText = "position:fixed;width:0;height:0;border:0";
  frame.srcdoc = `<!doctype html><html lang="fr"><head><meta charset="utf-8">
    <title>Horaires ${safe(line.code)}</title><style>
    @page { size: A4 landscape; margin: 12mm; }
    body { font-family: Arial, sans-serif; color: #111; font-size: 11px; }
    header { border-bottom: 3px solid #003629; padding-bottom: 8px; }
    h1 { margin: 0; color: #003629; font-size: 20px; } h2 { font-size: 15px; } h3 { font-size: 12px; }
    table { width: 100%; border-collapse: collapse; margin-bottom: 12px; page-break-inside: avoid; }
    th, td { border: 1px solid #999; padding: 4px; text-align: center; }
    th { background: #e9efea; } small { display: block; font-weight: normal; }
    .stop { text-align: left; font-weight: bold; }
    * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    </style></head><body>
    <header><h1>Ligne ${safe(line.code)} — ${safe(line.name)}</h1>
    <div>Smart TUN_MOVE • Édité le ${new Date().toLocaleDateString("fr-FR")}</div></header>
    ${content || "<p>Aucun horaire enregistré pour cette ligne.</p>"}
    </body></html>`;

  frame.onload = () => {
    const page = frame.contentWindow;
    page.onafterprint = () => frame.remove();
    page.focus();
    page.print();
  };
  document.body.appendChild(frame);
}
