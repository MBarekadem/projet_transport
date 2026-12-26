import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import Layout, { useStored, card, input, primaryBtn } from './Layout';

export default function Trajet() {
  const [stops, setStops] = useStored('arrets', []);
  const [routes, setRoutes] = useStored('trajets', []);
  const [draft, setDraft] = useState([]); // ids des arrêts, dans l'ordre
  const [name, setName] = useState('');
  const [pending, setPending] = useState(null); // point cliqué
  const [stopName, setStopName] = useState('');
  const mapEl = useRef(null);
  const map = useRef(null);
  const layer = useRef(null);

  useEffect(() => {
    map.current = L.map(mapEl.current).setView([36.8065, 10.1815], 12);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '© OpenStreetMap' }).addTo(map.current);
    layer.current = L.layerGroup().addTo(map.current);
    map.current.on('click', (e) => setPending(e.latlng));
    return () => map.current.remove();
  }, []);

  const find = (id) => stops.find((s) => s.id === id);

  useEffect(() => {
    layer.current.clearLayers();
    stops.forEach((s) => {
      const label = document.createElement('span');
      label.textContent = s.nom;
      L.circleMarker([s.lat, s.lng], { radius: 8, color: draft.includes(s.id) ? '#a23e18' : '#1b4d3e', fillOpacity: 0.8, bubblingMouseEvents: false })
        .bindTooltip(label)
        .on('click', () => setDraft((d) => (d.at(-1) === s.id ? d : [...d, s.id])))
        .addTo(layer.current);
    });
    if (pending) L.circleMarker(pending, { radius: 8, dashArray: '3' }).addTo(layer.current);
    L.polyline(draft.map(find).filter(Boolean).map((s) => [s.lat, s.lng]), { color: '#a23e18', weight: 4 }).addTo(layer.current);
  }, [stops, draft, pending]);

  const addStop = (e) => {
    e.preventDefault();
    setStops([...stops, { id: Date.now(), nom: stopName.trim(), lat: pending.lat, lng: pending.lng }]);
    setStopName('');
    setPending(null);
  };
  const removeStop = (id) => {
    if (routes.some((r) => r.arrets.includes(id))) return window.alert('Cet arrêt est utilisé par un trajet. Supprimez d’abord le trajet.');
    setStops(stops.filter((s) => s.id !== id));
    setDraft(draft.filter((x) => x !== id));
  };
  const saveRoute = () => {
    setRoutes([...routes, { id: Date.now(), nom: name.trim(), arrets: draft }]);
    setName('');
    setDraft([]);
  };

  return (
    <Layout title="Trajets">
      <p>Cliquez sur la carte pour ajouter un arrêt, puis sur les arrêts dans l’ordre pour construire un trajet.</p>
      <div className="grid gap-space-lg lg:grid-cols-3">
        <div ref={mapEl} className="lg:col-span-2 h-[560px] rounded-xl z-0" />
        <div className="flex flex-col gap-space-md">
          {pending && (
            <form onSubmit={addStop} className={`${card} flex flex-col gap-space-sm`}>
              <input autoFocus required className={input} placeholder="Nom de l’arrêt" value={stopName} onChange={(e) => setStopName(e.target.value)} />
              <button className={primaryBtn} disabled={!stopName.trim()}>Ajouter l’arrêt</button>
              <button type="button" onClick={() => setPending(null)}>Annuler</button>
            </form>
          )}
          <div className={`${card} flex flex-col gap-space-sm`}>
            <h2 className="font-title-md text-title-md">Nouveau trajet</h2>
            <ol className="list-decimal pl-space-lg">{draft.map((id, i) => <li key={i}>{find(id)?.nom}</li>)}</ol>
            <input className={input} placeholder="Nom du trajet" value={name} onChange={(e) => setName(e.target.value)} />
            <button className={primaryBtn} disabled={draft.length < 2 || !name.trim()} onClick={saveRoute}>Enregistrer le trajet</button>
            <button onClick={() => setDraft(draft.slice(0, -1))}>Retirer le dernier arrêt</button>
          </div>
          <div className={card}>
            <h2 className="font-title-md text-title-md">Arrêts ({stops.length})</h2>
            {stops.map((s) => (
              <div key={s.id} className="flex justify-between">{s.nom}<button className="text-error" onClick={() => removeStop(s.id)}>Supprimer</button></div>
            ))}
          </div>
          <div className={card}>
            <h2 className="font-title-md text-title-md">Trajets enregistrés ({routes.length})</h2>
            {routes.map((r) => (
              <div key={r.id} className="flex justify-between gap-space-sm">
                <button className="text-left" onClick={() => setDraft(r.arrets)}>{r.nom}</button>
                <button className="text-error" onClick={() => setRoutes(routes.filter((x) => x.id !== r.id))}>Supprimer</button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Layout>
  );
}