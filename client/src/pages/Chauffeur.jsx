
import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import logo from '../assets/logo.png';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const label = 'font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant';
const box = 'bg-surface-container-lowest rounded-xl p-space-lg shadow-sm';
const big = 'flex items-center justify-center gap-space-sm px-space-lg py-space-md rounded-xl font-title-md text-title-md shadow-md active:scale-[0.98] transition-all disabled:opacity-40 disabled:cursor-not-allowed';
const field = 'w-full px-space-md py-space-sm rounded-lg bg-surface-container-low text-on-surface outline-none focus:ring-2 focus:ring-primary';
const Icon = ({ name }) => <span className="material-symbols-outlined">{name}</span>;

const getId = (x) => (x ? String(x._id || x.id || x) : '');

const format = (d) =>
  d
    ? new Date(d).toLocaleString('fr-FR', {
        dateStyle: 'short',
        timeStyle: 'short',
      })
    : '-';

const STATUS = {
  scheduled: 'Ready to Depart',
  in_progress: 'Trip In Progress',
  delayed: 'Trip Delayed',
  completed: 'Trip Completed',
  cancelled: 'Trip Cancelled',
};

const getBusImage = (bus) =>
  bus?.photo || bus?.image || bus?.imageUrl || '';

const resizeImage = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => {
      const img = new Image();

      img.onload = () => {
        const canvas = document.createElement('canvas');
        const maxSize = 800;

        let width = img.width;
        let height = img.height;

        if (width > height && width > maxSize) {
          height = Math.round((height * maxSize) / width);
          width = maxSize;
        } else if (height > maxSize) {
          width = Math.round((width * maxSize) / height);
          height = maxSize;
        }

        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);

        resolve(canvas.toDataURL('image/jpeg', 0.8));
      };

      img.onerror = reject;
      img.src = reader.result;
    };

    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

export function LogoutButton() {
  const navigate = useNavigate();

  const logout = () => {
    ['token', 'role', 'chauffeur'].forEach((k) =>
      localStorage.removeItem(k)
    );

    navigate('/sign_in', { replace: true });
  };

  return (
    <button
      type="button"
      onClick={logout}
      className="mt-auto m-space-md flex items-center px-space-md py-space-sm rounded-lg font-label-lg text-label-lg text-error hover:bg-error-container"
    >
      <Icon name="logout" />
      Déconnexion
    </button>
  );
}

export default function Chauffeur() {
  const navigate = useNavigate();

  const [profile, setProfile] = useState(null);
  const [current, setCurrent] = useState(null);
  const [next, setNext] = useState(null);
  const [all, setAll] = useState([]);

  const [edit, setEdit] = useState(null);
  const [report, setReport] = useState(null);

  const [gps, setGps] = useState(null);
  const [toast, setToast] = useState('');
  const [busy, setBusy] = useState(false);
  const [now, setNow] = useState(Date.now());

  const mapEl = useRef(null);
  const map = useRef(null);
  const layer = useRef(null);
  const lastSent = useRef(0);

  const request = useCallback(
    async (path, method = 'GET', body) => {
      const res = await fetch(API + path, {
        method,
        cache: 'no-store',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
        body: body && JSON.stringify(body),
      });

      if (res.status === 401) {
        navigate('/sign_in', { replace: true });
      }

      const json = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(json.message || `Erreur ${res.status} : ${path}`);
      }

      return json;
    },
    [navigate]
  );

  const load = useCallback(async () => {
    const [me, trips, list] = await Promise.allSettled([
      request('/api/auth/me'),
      request('/api/driver/trips/current'),
      request('/api/chauffeur/me/trips'),
    ]);

    if (me.status === 'fulfilled') {
      setProfile(me.value.chauffeur || me.value);
    }

    if (trips.status === 'fulfilled') {
      setCurrent(trips.value.currentTrip || null);
      setNext(trips.value.nextTrip || null);
    }

    if (list.status === 'fulfilled') {
      setAll(list.value.trips || []);
    }

    const error = [me, trips].find((r) => r.status === 'rejected');

    if (error) {
      setToast(error.reason.message);
    }
  }, [request]);

  useEffect(() => {
    load();

    const refresh = setInterval(load, 30000);
    const clock = setInterval(() => setNow(Date.now()), 1000);

    return () => {
      clearInterval(refresh);
      clearInterval(clock);
    };
  }, [load]);

  useEffect(() => {
    if (!toast) return;

    const timer = setTimeout(() => setToast(''), 4000);

    return () => clearTimeout(timer);
  }, [toast]);

  const trip = current || next;

  const info = all.find((t) => getId(t) === getId(trip));

  const lineStops = trip?.line?.stops || [];

  const stops = lineStops[0]?.name
    ? lineStops
    : info?.stops || [];

  const done = new Set(
    (trip?.completedStops || []).map(getId)
  );

  const nextStop = stops.find((s) => !done.has(getId(s)));

  const running = ['in_progress', 'delayed'].includes(trip?.status);

  const seconds =
    running && trip.actualDepartureTime
      ? Math.max(
          0,
          Math.floor(
            (now - new Date(trip.actualDepartureTime)) / 1000
          )
        )
      : 0;

  const elapsed = [
    seconds / 3600,
    (seconds % 3600) / 60,
    seconds % 60,
  ]
    .map((n) => String(Math.floor(n)).padStart(2, '0'))
    .join(':');

  // GPS du chauffeur
  useEffect(() => {
    if (!navigator.geolocation) return;

    const watch = navigator.geolocation.watchPosition(
      ({ coords }) => {
        setGps(coords);

        if (running && Date.now() - lastSent.current > 10000) {
          lastSent.current = Date.now();

          request('/api/driver/location', 'PATCH', {
            latitude: coords.latitude,
            longitude: coords.longitude,
          }).catch((e) => console.warn(e.message));
        }
      },
      () => setGps(null),
      { enableHighAccuracy: true }
    );

    return () => navigator.geolocation.clearWatch(watch);
  }, [running, request]);

  // Initialisation de la carte
  useEffect(() => {
    map.current = L.map(mapEl.current).setView(
      [36.8065, 10.1815],
      12
    );

    L.tileLayer(
      'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
      {
        attribution: '&copy; OpenStreetMap',
      }
    ).addTo(map.current);

    layer.current = L.layerGroup().addTo(map.current);

    return () => map.current?.remove();
  }, []);

  // Affichage des arrêts sur la carte
  useEffect(() => {
    if (!layer.current || !map.current) return;

    layer.current.clearLayers();

    const points = stops
      .filter((s) => s.location)
      .map((s) => {
        const p = [
          s.location.latitude,
          s.location.longitude,
        ];

        L.circleMarker(p, {
          radius: 6,
          color: '#1b4d3e',
        })
          .bindTooltip(s.name)
          .addTo(layer.current);

        return p;
      });

    if (points.length) {
      L.polyline(points, {
        color: '#1b4d3e',
      }).addTo(layer.current);

      map.current.fitBounds(points, {
        padding: [30, 30],
      });
    }
  }, [getId(trip), stops.length]);

  const run = async (path, method, body, message) => {
    setBusy(true);

    let ok = false;

    try {
      await request(path, method, body);
      await load();

      setToast(message);
      ok = true;
    } catch (e) {
      setToast(e.message);
    }

    setBusy(false);

    return ok;
  };

  const tripPath = `/api/driver/trips/${getId(trip)}`;

  // Signalement retard ou incident
  const sendReport = async (e) => {
    e.preventDefault();

    const { kind, text, minutes, type, severity } = report;

    const body =
      kind === 'delay'
        ? {
            reason: text,
            description: '',
            delayMinutes: Number(minutes),
          }
        : {
            type,
            severity,
            description: text,
          };

    if (
      await run(
        `${tripPath}/${kind}`,
        'POST',
        body,
        'Signalement envoyé.'
      )
    ) {
      setReport(null);
    }
  };

  // Sélection de la photo du chauffeur
  const handlePhotoChange = async (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setToast('Veuillez choisir une image valide.');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setToast('La photo ne doit pas dépasser 5 Mo.');
      return;
    }

    try {
      const photo = await resizeImage(file);

      setEdit((previous) => ({
        ...previous,
        photo,
      }));
    } catch {
      setToast('Impossible de lire cette image.');
    }
  };

  // Modification du profil
  const saveProfile = async (e) => {
    e.preventDefault();

    const { nom, prenom, email, telephone, photo } = edit;

    const success = await run(
      '/api/chauffeur/me',
      'PUT',
      {
        nom,
        prenom,
        email,
        telephone,
        photo,
      },
      'Profil mis à jour.'
    );

    if (success) {
      setEdit(null);
    }
  };

  const input = (state, set, key, props = {}) => (
    <input
      className={field}
      required
      value={state[key] || ''}
      onChange={(e) =>
        set({
          ...state,
          [key]: e.target.value,
        })
      }
      {...props}
    />
  );

  const select = (key, options) => (
    <select
      className={field}
      value={report[key]}
      onChange={(e) =>
        setReport({
          ...report,
          [key]: e.target.value,
        })
      }
    >
      {options.map((o) => (
        <option key={o} value={o}>
          {o}
        </option>
      ))}
    </select>
  );

  // Informations du bus
  const bus = trip?.bus || info?.bus || null;
  const busImage = getBusImage(bus);

  return (
    <div className="bg-surface font-body-md text-body-md text-on-surface min-h-screen">

      {/* SIDEBAR */}
      <aside className="fixed left-0 top-0 h-full w-64 bg-surface-container-low flex flex-col py-space-lg">
        <img
          src={logo}
          alt="Smart TUN_MOVE Logo"
          className="h-12 object-contain"
        />

        <LogoutButton />
      </aside>

      <div className="pl-64">

        {/* HEADER */}
        <header className="fixed top-0 left-64 right-0 h-16 bg-surface/80 backdrop-blur-xl z-40 px-space-xl flex items-center justify-between">
          <span className="font-title-md text-title-md text-on-surface-variant">
            Operations Console
          </span>

          <div className="w-8 h-8 rounded-full bg-primary text-on-primary flex items-center justify-center overflow-hidden">
            {profile?.photo ? (
              <img
                src={profile.photo}
                alt="Profil"
                className="w-full h-full object-cover"
              />
            ) : (
              <Icon name="person" />
            )}
          </div>
        </header>

        <main className="pt-20 px-space-xl py-space-lg flex flex-col gap-space-xl">

          {/* PROFIL ET LIGNE */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg">

            {/* PROFIL CHAUFFEUR */}
            <div className={`lg:col-span-7 ${box}`}>

              <div className="flex items-center gap-space-md">

                <div className="w-20 h-20 rounded-2xl bg-surface-container-high overflow-hidden flex items-center justify-center shrink-0">
                  {profile?.photo ? (
                    <img
                      src={profile.photo}
                      alt="Photo du chauffeur"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <Icon name="person" />
                  )}
                </div>

                <div className="min-w-0">
                  

                  <h1 className="font-headline-sm text-headline-sm">
                    {profile
                      ? `${profile.prenom} ${profile.nom}`
                      : 'Chargement...'}
                  </h1>

                  <p className="text-on-surface-variant break-all">
                    email: {profile?.email}
                  </p>

                  <p className="text-on-surface-variant">
                    telephone: {profile?.telephone}
                  </p>
                </div>
              </div>

              <button
                type="button"
                disabled={!profile}
                onClick={() =>
                  setEdit({
                    ...profile,
                    photo: profile.photo || '',
                  })
                }
                className="mt-space-md px-space-md py-space-sm rounded-lg bg-primary-fixed text-on-primary-fixed flex items-center gap-space-sm"
              >
                <Icon name="edit" />
                Modifier le profil
              </button>
            </div>

            {/* INFORMATIONS LIGNE */}
            <div className="lg:col-span-5 bg-primary text-on-primary rounded-xl p-space-lg shadow-md">

              <span className="px-3 py-1 rounded-lg bg-primary-container font-title-md text-title-md">
                Line {trip?.line?.code || '-'}
              </span>

              <p className="mt-space-md font-headline-sm text-headline-sm">
                {trip
                  ? `${trip.line?.origin || stops[0]?.name || '-'} → ${
                      trip.line?.destination ||
                      stops[stops.length - 1]?.name ||
                      '-'
                    }`
                  : 'Aucun trajet programmé'}
              </p>

              <p className="mt-1">
                {stops.length} arrêts • {format(trip?.departureTime)}
              </p>
            </div>
          </section>

          {/* NOUVEL ESPACE MON BUS */}
          <section className={box}>

            <div className="flex items-center justify-between mb-space-md">
              <div>
                <span className={label}>Véhicule affecté</span>
                <h2 className="font-headline-sm text-headline-sm">
                  Mon bus
                </h2>
              </div>

              <span className="px-3 py-1 rounded-lg bg-primary-fixed text-on-primary-fixed">
                <Icon name="directions_bus" />
                {' '}Bus
              </span>
            </div>

            {bus ? (
              <div className="grid grid-cols-1 md:grid-cols-12 gap-space-lg items-center">

                {/* IMAGE BUS */}
                <div className="md:col-span-5 h-48 rounded-xl bg-surface-container-low overflow-hidden flex items-center justify-center">
                  {busImage ? (
                    <img
                      src={busImage}
                      alt="Photo du bus affecté"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="flex flex-col items-center gap-2 text-on-surface-variant">
                      <Icon name="directions_bus" />
                      <p>Aucune photo disponible</p>
                    </div>
                  )}
                </div>

                {/* INFORMATIONS BUS */}
                <div className="md:col-span-7 grid grid-cols-2 gap-space-md">

                  <div className="bg-surface-container-low rounded-xl p-space-md">
                    <p className={label}>Matricule</p>
                    <p className="font-title-md text-title-md">
                      {bus.registrationNumber || '-'}
                    </p>
                  </div>

                  <div className="bg-surface-container-low rounded-xl p-space-md">
                    <p className={label}>Modèle</p>
                    <p className="font-title-md text-title-md">
                      {bus.label || bus.model || '-'}
                    </p>
                  </div>

                  <div className="bg-surface-container-low rounded-xl p-space-md">
                    <p className={label}>Capacité</p>
                    <p className="font-title-md text-title-md">
                      {bus.capacity
                        ? `${bus.capacity} places`
                        : '-'}
                    </p>
                  </div>

                  <div className="bg-surface-container-low rounded-xl p-space-md">
                    <p className={label}>État</p>
                    <p className="font-title-md text-title-md">
                      {bus.status || '-'}
                    </p>
                  </div>

                  <div className="col-span-2 bg-surface-container-low rounded-xl p-space-md">
                    <p className={label}>Ligne actuelle</p>
                    <p className="font-title-md text-title-md">
                      {trip?.line?.name || trip?.line?.code || 'Aucune ligne'}
                    </p>
                  </div>

                </div>
              </div>
            ) : (
              <div className="text-center py-space-xl text-on-surface-variant">
                <Icon name="directions_bus" />
                <p>Aucun bus ne vous est actuellement affecté.</p>
              </div>
            )}
          </section>

          {/* STATUT DU TRAJET */}
          <section className="bg-surface-container-low rounded-xl p-space-lg shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-space-md">

            <div>
              <span className={label}>Trip Status</span>

              <p className="font-title-lg text-title-lg">
                {trip
                  ? STATUS[trip.status] || trip.status
                  : 'No Scheduled Trip'}
              </p>

              <p className="tabular-nums">{elapsed}</p>
            </div>

            <div className="grid grid-cols-2 gap-space-md md:min-w-[380px]">

              <button
                type="button"
                disabled={busy || trip?.status !== 'scheduled'}
                onClick={() =>
                  run(
                    `${tripPath}/start`,
                    'PATCH',
                    undefined,
                    'Trajet démarré.'
                  )
                }
                className={`${big} bg-primary text-on-primary`}
              >
                <Icon name="play_arrow" />
                Start Trip
              </button>

              <button
                type="button"
                disabled={busy || !running}
                onClick={() =>
                  run(
                    `${tripPath}/finish`,
                    'PATCH',
                    undefined,
                    'Trajet terminé.'
                  )
                }
                className={`${big} bg-secondary text-on-secondary`}
              >
                <Icon name="stop" />
                End Trip
              </button>
            </div>
          </section>

          {/* ARRÊTS ET CARTE */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-space-xl items-start">

            <div className={`lg:col-span-7 ${box} flex flex-col gap-space-sm`}>

              <div className="flex items-center justify-between">
                <h2 className="font-headline-sm text-headline-sm">
                  Stop-by-Stop Schedule
                </h2>

                <button
                  type="button"
                  disabled={busy || !running || !nextStop}
                  onClick={() =>
                    run(
                      `${tripPath}/stops/${getId(nextStop)}/complete`,
                      'PATCH',
                      undefined,
                      'Arrêt validé.'
                    )
                  }
                  className="flex items-center gap-space-xs px-space-md py-space-sm rounded-lg bg-primary-fixed text-on-primary-fixed disabled:opacity-40"
                >
                  <Icon name="check_circle" />
                  Mark Stop Cleared
                </button>
              </div>

              {stops.map((s) => {
                const cleared = done.has(getId(s));
                const active = running && s === nextStop;

                return (
                  <div
                    key={getId(s)}
                    className={`flex justify-between p-space-md rounded-xl ${
                      active
                        ? 'bg-primary text-on-primary shadow-md'
                        : 'bg-surface-container-low'
                    }`}
                  >
                    <div>
                      <p className="font-title-md text-title-md">
                        {s.name}
                      </p>

                      <p>
                        Sched{' '}
                        {info?.stops?.find(
                          (x) => getId(x) === getId(s)
                        )?.time || '-'}
                      </p>
                    </div>

                    <span>
                      {cleared
                        ? 'Cleared'
                        : active
                        ? 'Next Stop'
                        : 'Upcoming'}
                    </span>
                  </div>
                );
              })}

              {!stops.length && (
                <p>Aucun arrêt à afficher.</p>
              )}
            </div>

            <div className="lg:col-span-5 flex flex-col gap-space-lg">

              <div className="relative isolate z-0 rounded-xl overflow-hidden shadow-sm">
                <div ref={mapEl} className="w-full h-48" />

                <p className="px-space-md py-space-sm">
                  {gps
                    ? `GPS actif • ${Math.round((gps.speed || 0) * 3.6)} km/h`
                    : 'GPS indisponible'}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-space-md">

                <button
                  type="button"
                  disabled={!running}
                  onClick={() =>
                    setReport({
                      kind: 'delay',
                      text: '',
                      minutes: 5,
                    })
                  }
                  className={`${big} bg-tertiary-fixed text-on-tertiary-fixed`}
                >
                  <Icon name="schedule" />
                  Report Delay
                </button>

                <button
                  type="button"
                  disabled={!running}
                  onClick={() =>
                    setReport({
                      kind: 'incident',
                      text: '',
                      type: 'other',
                      severity: 'medium',
                    })
                  }
                  className={`${big} bg-error-container text-on-error-container`}
                >
                  <Icon name="warning" />
                  Report Incident
                </button>
              </div>

              {report && (
                <form
                  onSubmit={sendReport}
                  className={`${box} flex flex-col gap-space-sm`}
                >
                  {report.kind === 'delay' ? (
                    input(report, setReport, 'minutes', {
                      type: 'number',
                      min: 1,
                    })
                  ) : (
                    <>
                      {select('type', [
                        'mechanical',
                        'accident',
                        'safety',
                        'passenger',
                        'other',
                      ])}

                      {select('severity', [
                        'low',
                        'medium',
                        'high',
                      ])}
                    </>
                  )}

                  {input(report, setReport, 'text', {
                    placeholder:
                      report.kind === 'delay'
                        ? 'Motif du retard'
                        : 'Description de l’incident',
                  })}

                  <button
                    disabled={busy}
                    className={`${big} bg-primary text-on-primary`}
                  >
                    Envoyer
                  </button>

                  <button
                    type="button"
                    onClick={() => setReport(null)}
                  >
                    Annuler
                  </button>
                </form>
              )}
            </div>
          </section>

          {/* HISTORIQUE DES TRAJETS */}
          <section className={`${box} overflow-x-auto`}>
            <h2 className="font-headline-sm text-headline-sm mb-space-md">
              Mes trajets affectés ({all.length})
            </h2>

            <table className="w-full text-left">
              <thead className="bg-surface-container-low">
                <tr>
                  {['Départ', 'Ligne', 'Bus', 'Statut'].map((h) => (
                    <th key={h} className="p-space-sm">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {all.map((t) => (
                  <tr key={getId(t)}>
                    <td className="p-space-sm">
                      {format(t.departureTime)}
                    </td>

                    <td className="p-space-sm">
                      {t.line?.code} {t.line?.name}
                    </td>

                    <td className="p-space-sm">
                      {t.bus?.registrationNumber || '-'}
                    </td>

                    <td className="p-space-sm">
                      {STATUS[t.status] || t.status}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>

        </main>
      </div>

      {/* POPUP MODIFICATION DU PROFIL */}
      {edit && (
        <div
          className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget && !busy) {
              setEdit(null);
            }
          }}
        >
          <div className="bg-surface-container-lowest w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-2xl shadow-2xl">

            {/* EN-TÊTE POPUP */}
            <div className="flex items-center justify-between p-space-lg border-b border-outline-variant">
              <div>
                <span className={label}>Paramètres du compte</span>
                <h2 className="font-headline-sm text-headline-sm">
                  Modifier mon profil
                </h2>
              </div>

              <button
                type="button"
                disabled={busy}
                onClick={() => setEdit(null)}
                className="w-10 h-10 rounded-full bg-surface-container-low flex items-center justify-center"
              >
                <Icon name="close" />
              </button>
            </div>

            <form
              onSubmit={saveProfile}
              className="p-space-lg flex flex-col gap-space-md"
            >

              {/* PHOTO DU CHAUFFEUR */}
              <div className="flex flex-col items-center gap-space-sm">

                <div className="w-28 h-28 rounded-full overflow-hidden bg-surface-container-high border-4 border-primary-fixed flex items-center justify-center">
                  {edit.photo ? (
                    <img
                      src={edit.photo}
                      alt="Aperçu de la photo"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <Icon name="person" />
                  )}
                </div>

                <label className="px-space-md py-space-sm rounded-lg bg-primary-fixed text-on-primary-fixed cursor-pointer flex items-center gap-space-sm">
                  <Icon name="add_a_photo" />
                  Choisir une photo

                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handlePhotoChange}
                  />
                </label>

                <p className="text-xs text-on-surface-variant">
                  JPG, PNG ou WEBP • Maximum 5 Mo
                </p>
              </div>

              <div className="grid sm:grid-cols-2 gap-space-md">

                <div className="flex flex-col gap-1">
                  <label className={label}>Prénom</label>
                  {input(edit, setEdit, 'prenom', {
                    placeholder: 'Prénom',
                  })}
                </div>

                <div className="flex flex-col gap-1">
                  <label className={label}>Nom</label>
                  {input(edit, setEdit, 'nom', {
                    placeholder: 'Nom',
                  })}
                </div>

                <div className="flex flex-col gap-1">
                  <label className={label}>E-mail</label>
                  {input(edit, setEdit, 'email', {
                    type: 'email',
                    placeholder: 'Adresse e-mail',
                  })}
                </div>

                <div className="flex flex-col gap-1">
                  <label className={label}>Téléphone</label>
                  {input(edit, setEdit, 'telephone', {
                    type: 'tel',
                    pattern: '\\d{8}',
                    placeholder: '8 chiffres',
                  })}
                </div>

              </div>

              <div className="flex flex-col sm:flex-row gap-space-sm mt-space-sm">

                <button
                  type="submit"
                  disabled={busy}
                  className={`${big} bg-primary text-on-primary flex-1`}
                >
                  <Icon name="save" />
                  {busy ? 'Enregistrement...' : 'Enregistrer'}
                </button>

                <button
                  type="button"
                  disabled={busy}
                  onClick={() => setEdit(null)}
                  className={`${big} bg-surface-container flex-1`}
                >
                  Annuler
                </button>

              </div>
            </form>
          </div>
        </div>
      )}

      {/* TOAST */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-space-lg right-space-lg z-[120] px-space-lg py-space-md rounded-xl bg-inverse-surface text-inverse-on-surface shadow-xl"
        >
          {toast}
        </div>
      )}

    </div>
  );
}
