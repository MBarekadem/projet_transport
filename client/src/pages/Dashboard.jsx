import { useCallback, useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import logo from '../assets/logo.png';
import { Link, useNavigate } from 'react-router-dom';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
// [chemin, clé de la réponse]
const SOURCES = {
  lines: ['/api/lines', 'lines'], stops: ['/api/stops', 'stops'], buses: ['/api/buses', 'buses'],
  drivers: ['/api/auth', 'chauffeurs'], trips: ['/api/trips', 'trips'],
  schedules: ['/api/schedules', 'schedules'], complaints: ['/api/reclamations', 'reclamations'],
};
const EMPTY = Object.fromEntries(Object.keys(SOURCES).map((k) => [k, []]));
const COLORS = ['#1b4d3e', '#a23e18', '#2563eb', '#7c3aed'];

const getId = (x) => (x ? String(x._id || x.id || x) : '');
const full = (v, list) => list.find((i) => getId(i) === getId(v)) || v;
const driverName = (d) => `${d?.prenom || ''} ${d?.nom || ''}`.trim() || d?.email || '-';
const percent = (n, total) => (total ? Math.round((n / total) * 100) : 0);
const sameDay = (a, b) => new Date(a).toDateString() === new Date(b).toDateString();

const label = 'font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant';
const small = 'font-label-sm text-label-sm text-on-surface-variant';
const title = 'font-headline-sm text-headline-sm text-on-surface';
const box = 'bg-surface-container-lowest rounded-xl p-space-lg shadow-sm';
const action = 'inline-block p-1.5 rounded-lg hover:bg-surface-container text-on-surface-variant hover:text-primary transition-colors';
const primary = 'flex items-center gap-space-xs px-space-md py-space-sm rounded-lg bg-primary text-on-primary hover:bg-primary-container font-label-lg text-label-lg transition-colors shadow-sm';

const Icon = ({ name, className = 'text-[18px]' }) => (
  <span className={`material-symbols-outlined ${className}`}>{name}</span>
);

const Bar = ({ value, color = 'bg-primary' }) => (
  <div className="w-full bg-surface-container-high rounded-full h-2 overflow-hidden">
    <div className={`${color} h-full rounded-full transition-all duration-700`} style={{ width: `${value}%` }} />
  </div>
);

const Stat = ({ name, icon, value, note, ratio }) => (
  <div className={`${box} flex flex-col justify-between gap-space-sm`}>
    <div className="flex items-start justify-between">
      <span className={label}>{name}</span>
      <Icon name={icon} className="text-primary text-[22px]" />
    </div>
    <span className="font-headline-lg text-headline-lg text-on-surface">{value}</span>
    {ratio !== undefined && <Bar value={ratio} />}
    <span className={small}>{note}</span>
  </div>
);

export function LogoutButton() {
  const navigate = useNavigate();
  const logout = () => {
    ['token', 'role', 'chauffeur'].forEach((k) => localStorage.removeItem(k));
    navigate('/sign_in', { replace: true });
  };
  return (
    <button type="button" onClick={logout} className="mt-auto m-space-md flex items-center px-space-md py-space-sm rounded-lg font-label-lg text-label-lg text-error hover:bg-error-container">
      <Icon name="logout" className="mr-space-sm text-[20px]" />Déconnexion
    </button>
  );
}

export default function Dashboard() {
  const navigate = useNavigate();
  const [data, setData] = useState(EMPTY);
  const [failed, setFailed] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [lineFilter, setLineFilter] = useState('');
  const mapEl = useRef(null);
  const map = useRef(null);
  const layer = useRef(null);

  const load = useCallback(async () => {
    setLoading(true);
    const token = localStorage.getItem('token');
    const entries = Object.entries(SOURCES);
    const results = await Promise.allSettled(entries.map(async ([, [path, key]]) => {
      const res = await fetch(`${API_URL}${path}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (res.status === 401) navigate('/sign_in', { replace: true });
      if (!res.ok) throw new Error(res.status);
      const json = await res.json();
      return Array.isArray(json) ? json : json[key] || [];
    }));
    // En cas d'échec, on garde les anciennes données
    setData((old) => Object.fromEntries(entries.map(([name], i) =>
      [name, results[i].status === 'fulfilled' ? results[i].value : old[name]])));
    setFailed(entries.filter((_, i) => results[i].status === 'rejected').map(([, [path]]) => path));
    setLoading(false);
  }, [navigate]);

  useEffect(() => {
    load();
    const timer = setInterval(load, 60000);
    return () => clearInterval(timer);
  }, [load]);

  useEffect(() => {
    const instance = L.map(mapEl.current).setView([36.8065, 10.1815], 12);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(instance);
    layer.current = L.layerGroup().addTo(instance);
    map.current = instance;
    return () => instance.remove();
  }, []);

  const { lines, stops, buses, drivers, trips, schedules, complaints } = data;

  useEffect(() => {
    layer.current.clearLayers();
    lines.forEach((line, i) => {
      if (lineFilter && getId(line) !== lineFilter) return;
      const color = COLORS[i % COLORS.length];
      const points = (line.stops || []).map((s) => full(s, stops))
        .filter((s) => s?.location)
        .map((s) => {
          const p = [Number(s.location.latitude), Number(s.location.longitude)];
          L.circleMarker(p, { radius: 6, color, fillOpacity: 0.9 })
            .bindTooltip(`${line.code} • ${s.name}`).addTo(layer.current);
          return p;
        });
      L.polyline(points, { color, weight: 4 }).addTo(layer.current);
      if (lineFilter && points.length) map.current.fitBounds(points, { padding: [60, 60] });
    });
  }, [lines, stops, lineFilter]);

  const now = new Date();
  const todayTrips = trips.filter((t) => sameDay(t.departureTime, now));
  const freeBuses = buses.filter((b) => b.status === 'available').length;
  const freeDrivers = drivers.filter((d) => d.disponibilite === 'disponible').length;
  const voyagesFor = (day, list = schedules) => list
    .filter((s) => s.isActive !== false && s.daysOfWeek?.includes(day))
    .reduce((n, s) => n + (s.departures?.length || 0), 0);

  const roster = trips
    .map((t) => {
      const bus = full(t.bus, buses);
      const driver = full(t.driver, drivers);
      const line = full(t.line, lines);
      return {
        id: getId(t), lineId: getId(t.line), driver, date: t.departureTime, status: t.status || '-',
        bus: bus?.registrationNumber || '-', name: driverName(driver),
        line: line?.code ? `${line.code} • ${line.name}` : '-',
      };
    })
    .filter((r) => `${r.bus} ${r.name} ${r.line}`.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => new Date(b.date) - new Date(a.date));

  const busStatuses = Object.entries(buses.reduce((acc, b) => {
    const s = b.status || 'inconnu';
    acc[s] = (acc[s] || 0) + 1;
    return acc;
  }, {}));

  // Semaine en cours, du lundi au dimanche
  const week = Array.from({ length: 7 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - ((date.getDay() + 6) % 7) + i);
    return {
      name: date.toLocaleDateString('en-US', { weekday: 'short' }),
      planned: voyagesFor(date.getDay()),
      assigned: trips.filter((t) => sameDay(t.departureTime, date)).length,
    };
  });
  const max = Math.max(1, ...week.flatMap((d) => [d.planned, d.assigned]));

  const nav = [['Dashboard', 'admin_panel_settings', 'Dashbord'], ['Bus', 'directions_bus', 'Bus'],
    ['Personnel', 'person', 'Personnel'], ['Trajet', 'map', 'Trajet'],
    ['Reclamations', 'report_problem', 'Reclamations']];

  return (
    <div className="bg-surface font-body-md text-body-md text-on-surface min-h-screen">
      <aside className={"fixed left-0 top-0 h-full w-64 bg-surface-container-low z-50 flex flex-col pt-space-lg pb-space-xl"}>
    <a href="accueil.jsx">   <div className={"flex items-center gap-space-sm px-space-lg mb-space-xl"}>

      <img alt={"Smart TUN_MOVE Logo"} className={"h-12 w-25 object-contain"} src={logo} />
  <span className={"font-headline-sm text-headline-sm text-primary tracking-tight"}>Kari Win ?</span>
  </div></a>
  
  <nav className={"flex-1 px-space-md space-y-space-xs"} data-active-classes={"bg-primary-container text-on-primary-container rounded-lg"}>
    
     <a aria-current={"page"} className={"flex items-center px-space-md py-space-sm font-label-lg transition-colors bg-primary-container text-on-primary-container rounded-lg"} data-path={"admin-portal"} href={"Dashboard"}>
    <span className={"material-symbols-outlined mr-space-sm text-[20px]"}>admin_panel_settings</span>Dashbord</a>
    <a className={"flex items-center px-space-md py-space-sm rounded-lg font-label-lg text-label-lg text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors"} data-path={"driver-portal"} href={"Bus"}>
      <span className={"material-symbols-outlined mr-space-sm text-[20px]"}>directions_bus</span>Bus</a>
    <a className={"flex items-center px-space-md py-space-sm rounded-lg font-label-lg text-label-lg text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors"} data-path={"driver-portal"} href={"Personnel"}>
      <span className={"material-symbols-outlined mr-space-sm text-[20px]"}>person</span>Personnel</a>
      <a className={"flex items-center px-space-md py-space-sm rounded-lg font-label-lg text-label-lg text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors"} data-path={"live-map"} href={"Trajet"}>
      <span className={"material-symbols-outlined mr-space-sm text-[20px]"}>map</span>Trajet</a>
      <a className={"flex items-center px-space-md py-space-sm rounded-lg font-label-lg text-label-lg text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors"} data-path={"live-map"} href={"Reclamations"}>
      <span className={"material-symbols-outlined mr-space-sm text-[20px]"}>report_problem</span>Reclamations</a>
      
    </nav>
     <LogoutButton />
  </aside>

      <div className="pl-64">
       

        <main className="relative pt-16 bg-surface px-space-xl py-space-lg">
          <div className="flex flex-col w-full gap-space-xl pb-space-xl">
            <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-space-md">
              <div>
               
                <h1 className="font-headline-lg text-headline-lg text-on-surface">Fleet & Operations</h1>
              </div>
             
            </section>

            {failed.length > 0 && (
              <p role="alert" className="rounded-lg bg-error-container text-on-error-container p-space-md">
                API indisponible : {failed.join(', ')}
              </p>
            )}

            <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-space-md">
              <Stat name="Available Buses" icon="directions_bus" value={freeBuses}
                ratio={percent(freeBuses, buses.length)} note={`sur ${buses.length} bus`} />
              <Stat name="Available Drivers" icon="badge" value={freeDrivers}
                ratio={percent(freeDrivers, drivers.length)} note={`sur ${drivers.length} chauffeurs`} />
              <Stat name="Today's Trips" icon="schedule" value={todayTrips.length}
                note={`${voyagesFor(now.getDay())} voyages planifiés aujourd'hui`} />
              <Stat name="Complaints" icon="report_problem"
                value={failed.includes('/api/reclamations') ? '-' : complaints.length} note="réclamations reçues" />
            </section>

            <section className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg items-stretch">
              <div className="lg:col-span-8 bg-surface-container-lowest rounded-xl shadow-md overflow-hidden relative isolate z-0 min-h-[420px]">
                <div ref={mapEl} className="absolute inset-0 z-0" />
                <div className="absolute top-space-md right-space-md z-10 flex flex-wrap gap-space-xs bg-surface/90 px-space-sm py-space-xs rounded-lg shadow-sm">
                  {[{ _id: '', code: 'All' }, ...lines].map((l) => (
                    <button key={getId(l._id)} type="button" onClick={() => setLineFilter(getId(l._id))}
                      className={`px-space-sm py-1 rounded-md font-label-sm text-label-sm ${lineFilter === getId(l._id) ? 'bg-primary text-on-primary' : 'text-on-surface-variant hover:bg-surface-container'}`}>
                      {l.code}
                    </button>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-4 bg-surface-container-low rounded-xl p-space-lg shadow-sm flex flex-col gap-space-sm">
             
                <h2 className={title}>Lines</h2>
                <div className="flex flex-col gap-space-sm max-h-80 overflow-y-auto">
                  {lines.map((l) => (
                    <button key={getId(l)} type="button" onClick={() => setLineFilter(getId(l))}
                      className="bg-surface-container-lowest rounded-lg p-space-md shadow-sm flex items-center gap-space-sm text-left">
                      <span className="px-space-sm py-1 rounded-md bg-primary text-on-primary font-label-lg text-label-lg">{l.code}</span>
                      <span className="min-w-0">
                        <span className="block font-title-md text-title-md truncate">{l.origin} → {l.destination}</span>
                        <span className={small}>{voyagesFor(now.getDay(), schedules.filter((s) => getId(s.line) === getId(l)))} voyages aujourd'hui</span>
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </section>

            <section className={box}>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-space-md mb-space-lg">
                <div>
             
                  <h2 className={title}>Bus Lines, Schedule & Trip Assignment</h2>
                </div>
                <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search Bus ID or Driver..."
                  className="px-space-md py-space-sm rounded-lg bg-surface-container-low focus:outline-none focus:bg-surface-container" />
              </div>
              <div className="overflow-auto max-h-96">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className={`${label} bg-surface-container-low`}>
                      {['Bus ID', 'Driver', 'Assigned Line', 'Departure', 'Status', 'Quick Actions'].map((h) => (
                        <th key={h} className="py-space-sm px-space-md">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {roster.map((r) => (
                      <tr key={r.id} className="hover:bg-surface-container-low/60 transition-colors">
                        <td className="py-space-md px-space-md font-title-md text-title-md">{r.bus}</td>
                        <td className="py-space-md px-space-md">{r.name}</td>
                        <td className="py-space-md px-space-md">
                          <span className="px-space-sm py-0.5 rounded bg-primary-fixed text-on-primary-fixed font-label-sm text-label-sm">{r.line}</span>
                        </td>
                        <td className="py-space-md px-space-md text-on-surface-variant">
                          {new Date(r.date).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' })}
                        </td>
                        <td className="py-space-md px-space-md">{r.status}</td>
                        <td className="py-space-md px-space-md">
                          <button type="button" title="Voir la ligne sur la carte" className={action}
                            onClick={() => { setLineFilter(r.lineId); mapEl.current.scrollIntoView({ behavior: 'smooth', block: 'center' }); }}>
                            <Icon name="my_location" />
                          </button>
                          {r.driver?.email && (
                            <a title="Envoyer un e-mail" href={`mailto:${r.driver.email}`} className={action}><Icon name="chat" /></a>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {roster.length === 0 && <p className="p-space-md">{loading ? 'Chargement...' : 'Aucun trajet trouvé.'}</p>}
              </div>
            </section>

            <section className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg">
              <div className="lg:col-span-5 bg-surface-container-low rounded-xl p-space-lg shadow-sm flex flex-col gap-space-sm">
                <h2 className={title}>Bus Status Summary</h2>
                {busStatuses.map(([status, count]) => (
                  <div key={status}>
                    <div className="flex justify-between"><span>{status}</span><span>{count}</span></div>
                    <Bar value={percent(count, buses.length)} />
                  </div>
                ))}
              </div>

              <div className={`lg:col-span-7 ${box} flex flex-col gap-space-sm`}>
                <span className={label}>Passenger Feedback</span>
                <h2 className={title}>Complaint Management Queue</h2>
                {complaints.slice(0, 3).map((c) => (
                  <div key={getId(c)} className="bg-surface-container-low rounded-lg p-space-md flex items-center justify-between gap-space-sm">
                    <p className="min-w-0 truncate font-title-md text-title-md">{c.sujet || c.subject || c.titre || c.description || c.message || 'Réclamation'}</p>
                    <Link to="/Reclamations" className={primary}>Review</Link>
                  </div>
                ))}
                {complaints.length === 0 && <p>Aucune réclamation à afficher.</p>}
              </div>
            </section>

            <section className={box}>
              <span className={label}>Analytics & Reports</span>
              <h2 className={title}>Weekly Planned Voyages vs. Assigned Trips</h2>
              <div className="flex gap-space-md">
                <span className={small}><span className="inline-block w-3 h-3 rounded-sm bg-primary mr-1" />Planned</span>
                <span className={small}><span className="inline-block w-3 h-3 rounded-sm bg-secondary mr-1" />Assigned</span>
              </div>
              <div className="grid grid-cols-7 gap-space-sm pt-space-md">
                {week.map((d) => (
                  <div key={d.name} className="flex flex-col items-center gap-space-xs">
                    <div className="w-full max-w-[40px] flex items-end gap-1 h-40">
                      <div title={`${d.planned}`} className="w-1/2 bg-primary rounded-t-md" style={{ height: `${percent(d.planned, max)}%` }} />
                      <div title={`${d.assigned}`} className="w-1/2 bg-secondary rounded-t-md" style={{ height: `${percent(d.assigned, max)}%` }} />
                    </div>
                    <span className={small}>{d.name}</span>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </main>
      </div>
    </div>
  );
}