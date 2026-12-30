import { Link } from 'react-router-dom';
import logo from '../assets/logo.png';
import bus_tunis from '../assets/bus-tunis.jpg';
import bus_track from '../assets/bus-tracking.jpg';
import bus_ville from '../assets/bus_ville.png';
import explore from '../assets/explore.png';
import green from '../assets/green.png';
import bus_city from '../assets/city.png';
import { useEffect, useState } from "react";

const STYLE = `
  .home-page :not(.material-symbols-outlined) { font-family: 'DM Sans', Arial, sans-serif !important; }
  .home-page { font-weight: 600; -webkit-font-smoothing: antialiased; }
  .home-page p, .home-page a, .home-page label, .home-page select { font-weight: 600; }
  .home-page h1, .home-page h2, .home-page h3, .home-page h4 { font-weight: 800 !important; }
  .home-page .text-on-surface-variant { color: #1f2d27; }
  @keyframes up { from { opacity: 0; transform: translateY(30px); } to { opacity: 1; transform: none; } }
  @keyframes zoom { from { transform: scale(1.12); opacity: .4; } to { transform: none; opacity: 1; } }
  @keyframes float { 50% { transform: translateY(-10px); } }
  .anim-up { animation: up .7s ease-out both; }
  .anim-zoom { animation: zoom 1.2s ease-out both; }
  .anim-float { display: inline-block; animation: float 3s ease-in-out infinite; }
  .reveal { transition: opacity .8s ease, transform .8s ease; }
  .reveal[data-hidden] { opacity: 0; transform: translateY(50px); }
  .lift { transition: transform .35s, box-shadow .35s; }
  .lift:hover { transform: translateY(-8px); box-shadow: 0 18px 35px rgba(0,54,41,.18); }
  .gallery img { transition: transform .7s ease; }
  .gallery:hover img { transform: scale(1.12); }
  .hero-bg { background: linear-gradient(125deg, #00211a, #00503c, #0b3d4a, #00211a); background-size: 300% 300%; animation: hero-flow 16s ease infinite; }
  .hero-grid { background-image: radial-gradient(rgba(255,255,255,.18) 1px, transparent 1px); background-size: 26px 26px;
    -webkit-mask-image: linear-gradient(to bottom, #000, transparent 90%); mask-image: linear-gradient(to bottom, #000, transparent 90%); }
  .orb { position: absolute; border-radius: 50%; filter: blur(80px); animation: drift 12s ease-in-out infinite; }
  @keyframes hero-flow { 50% { background-position: 100% 50%; } }
  @keyframes drift { 50% { transform: translate(50px, -40px) scale(1.15); } }
  @media (prefers-reduced-motion: reduce) {
    .hero-bg, .orb { animation: none; }
    .anim-up, .anim-zoom, .anim-float { animation: none; }
    .reveal, .lift, .gallery img { transition: none; }
  }
`;

const slides = [
  { title: "Your City. Your Bus.", highlight: "Your Journey.", image: bus_tunis, imageAlt: "Kar_Win bus in a Tunisian city", caption: "Kar_Win ? • Your mobility made simple",
    paragraphs: ["Discover a new way to travel with a smart platform dedicated to public bus transport.", "Enjoy a connected network, real-time information and a service closer to you."] },
  { title: "Stay Connected.", highlight: "Travel Smarter.", image: bus_track, imageAlt: "Real-time bus tracking", caption: "Kar_Win ? • Your bus within reach",
    paragraphs: ["Track buses in real time and check the key information for your line.", "Plan your trips ahead and cut waiting time with smarter mobility."] },
  { title: "Move Together.", highlight: "Move Forward.", image: bus_city, imageAlt: "Public transport in a city", caption: "Kar_Win ? • A greener city",
    paragraphs: ["Kar_Win brings passengers closer to their destination with easy access to public transport.", "Together, let us build a more connected, accessible and eco-friendly city."] },
];
const highlights = [["schedule", "Real Time", "Track your buses live"], ["verified_user", "Safe Travel", "Reliable transport"], ["energy_savings_leaf", "Greener City", "Reduce our footprint"]];
const gallery = [
  [explore, "Explore the City", "Comfortable rides across Greater Tunis."],
  [bus_track, "Track Your Bus", "Know where your bus is before you leave."],
  [green, "Travel Green", "One bus can replace dozens of cars."],
];
const steps = [
  ["search", "Find Your Line", "Browse the lines and pick the stop closest to you."],
  ["schedule", "Check the Timetable", "See the departure and arrival times for each trip."],
  ["directions_bus", "Hop On Board", "Follow your bus on the live map and ride."],
];
const benefits = [
  ["map", "Live Map", "Follow buses in service across the network."],
  ["notifications_active", "Service Alerts", "Stay informed about delays and disruptions."],
  ["eco", "Cleaner Mobility", "Every bus ride helps reduce traffic and emissions."],
];
const faqs = [
  ["How can I find my bus line?", "Open Lines & Timetables and search by line code, name or stop."],
  ["Can I track my bus in real time?", "Yes. The Live Map shows buses on a trip when their GPS position is available."],
  ["Where can I see departure times?", "Each line page lists its trips with arrival and departure times."],
  ["Are timetables the same every day?", "No. They can differ between weekdays, Saturdays and Sundays."],
];
const links = [["/map", "Live Map"], ["/lines", "Lines & Timetables"], ["/ticker", "Digital Tickets"]];
const BUS_STATUS = { available: "Available", in_service: "In Service", maintenance: "Maintenance", inactive: "Out of Service" };
const TRIP_STATUS = { scheduled: "Scheduled", in_progress: "In Progress", delayed: "Delayed", completed: "Completed", cancelled: "Cancelled" };

const tag = "font-label-sm text-secondary uppercase tracking-wider";
const heading = "font-headline-lg text-on-surface mt-space-xs";
const muted = "text-sm text-on-surface-variant";
const button = "bg-primary text-on-primary hover:bg-primary-container font-label-lg py-3 px-4 rounded-lg flex items-center justify-center gap-space-sm";
const empty = "rounded-xl bg-surface-container-low p-8 text-center";
const lineCode = (line) => line?.code || line?.name || "Line";
const origin = (line) => line?.origin || line?.stops?.[0]?.name || "Unknown origin";
const destination = (line) => line?.destination || line?.stops?.[line.stops.length - 1]?.name || "Unknown destination";
const formatTime = (value) => {
  const date = new Date(value);
  return !value || Number.isNaN(date.getTime()) ? "—" : date.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
};

function HeroCarousel() {
  const [active, setActive] = useState(0);
  const slide = slides[active];
  const move = (step) => setActive((prev) => (prev + step + slides.length) % slides.length);

  // Change de diapositive toutes les 6 secondes
  useEffect(() => {
    const timer = setTimeout(() => move(1), 6000);
    return () => clearTimeout(timer);
  }, [active]);

  return (
    <section className="hero-bg relative overflow-hidden pt-12 pb-28 lg:pt-20 lg:pb-36">
      <div aria-hidden="true" className="absolute inset-0 pointer-events-none">
        <div className="hero-grid absolute inset-0" />
        <div className="orb w-96 h-96 -top-20 -left-20 bg-emerald-400/30" />
        <div className="orb w-80 h-80 top-1/3 right-0 bg-orange-500/25" style={{ animationDelay: "-4s" }} />
        <div className="orb w-72 h-72 bottom-0 left-1/3 bg-cyan-400/20" style={{ animationDelay: "-8s" }} />
        <svg className="absolute bottom-0 left-0 w-full h-16 lg:h-24 text-surface" viewBox="0 0 1440 100" preserveAspectRatio="none">
          <path fill="currentColor" d="M0 50 C 240 110 480 0 720 40 C 960 80 1200 110 1440 30 L 1440 100 L 0 100 Z" />
        </svg>
      </div>
      <div className="relative z-10 max-w-7xl mx-auto px-margin grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div key={slide.title} className="anim-up lg:col-span-5 flex flex-col gap-6">
          <h1 className="font-display-lg text-display-lg text-white drop-shadow-lg">{slide.title}<span className="block text-transparent bg-clip-text bg-gradient-to-r from-emerald-300 to-amber-200">{slide.highlight}</span></h1>
          <div className="space-y-4">
            {slide.paragraphs.map((p) => <p key={p} className="font-body-lg text-body-lg text-white/85 max-w-xl">{p}</p>)}
          </div>
          <div className="grid grid-cols-3 gap-3 pt-5">
            {highlights.map(([icon, title, text]) => (
              <div key={title} className="lift rounded-2xl bg-white/10 border border-white/15 backdrop-blur-md p-3">
                <span className="material-symbols-outlined anim-float text-emerald-300 text-3xl">{icon}</span>
                <h3 className="font-semibold text-white mt-2">{title}</h3>
                <p className="text-sm text-white/75 mt-1">{text}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="lg:col-span-7 relative overflow-hidden rounded-3xl shadow-2xl ring-4 ring-white/15">
          <img key={slide.image} src={slide.image} alt={slide.imageAlt} className="anim-zoom w-full h-[350px] lg:h-[510px] object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
          <p className="absolute bottom-8 left-8 right-8 text-white text-lg font-semibold">{slide.caption}</p>
          {[[-1, "left-4", "chevron_left", "Previous slide"], [1, "right-4", "chevron_right", "Next slide"]].map(([step, side, icon, label]) => (
            <button key={icon} type="button" aria-label={label} onClick={() => move(step)} className={`absolute ${side} top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white text-primary shadow-lg flex items-center justify-center hover:scale-110 transition`}>
              <span className="material-symbols-outlined">{icon}</span>
            </button>
          ))}
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
            {slides.map((s, i) => <button key={s.title} type="button" aria-label={`Show slide ${i + 1}`} onClick={() => setActive(i)} className={`h-2.5 rounded-full transition-all ${active === i ? "w-8 bg-primary" : "w-2.5 bg-white/80"}`} />)}
          </div>
        </div>
      </div>
    </section>
  );
}

export default function Accueil() {
  const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";
  const [data, setData] = useState({ buses: [], lines: [], departures: [], alerts: [], stats: {} });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [bus, setBus] = useState(null);
  const [line, setLine] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    const load = async () => {
      try {
        const response = await fetch(`${API_URL}/api/public/home`, { signal: controller.signal });
        const payload = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error("Unable to load network data.");
        const d = payload.data || payload;
        const list = (value) => (Array.isArray(value) ? value : []);
        const next = { buses: list(d.buses), lines: list(d.lines), departures: list(d.departures), alerts: list(d.alerts), stats: d.stats || {} };
        setData(next);
        setBus(next.buses.find((b) => ["available", "in_service"].includes(b.status)) || null);
        setLine(next.lines.find((l) => l.isActive !== false) || null);
      } catch (err) {
        if (err.name !== "AbortError") setError("Unable to connect to the server.");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };
    load();
    return () => controller.abort();
  }, [API_URL]);

  useEffect(() => {
    if (!window.IntersectionObserver || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const observer = new IntersectionObserver((entries) => entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      delete entry.target.dataset.hidden;
      observer.unobserve(entry.target);
    }), { threshold: 0.08 });
    document.querySelectorAll(".reveal").forEach((el) => {
      el.dataset.hidden = "";
      observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  const activeLines = data.lines.filter((l) => l.isActive !== false);
  const activeBuses = data.buses.filter((b) => ["available", "in_service"].includes(b.status));
  const count = (value) => (loading ? "—" : value);
  const stats = [
    ["directions_bus", "Active Buses", count(data.stats.activeBuses ?? activeBuses.length), "Buses available or in service"],
    ["route", "Available Lines", count(data.stats.activeLines ?? activeLines.length), "Currently active lines"],
    ["schedule", "Upcoming Departures", count(data.stats.upcomingDepartures ?? data.departures.length), "Scheduled departures available"],
    ["campaign", "Transport Alerts", count(data.stats.alerts ?? data.alerts.length), data.alerts.length ? data.alerts.slice(0, 2).map((a) => a.message || a.reason || "Disruption reported").join(" • ") : "No alerts reported."],
  ];

  return (
    <div className="home-page bg-surface font-body-md text-body-md text-on-surface min-h-screen">
      <style>{STYLE}</style>
      <header className="fixed top-0 w-full z-50 bg-surface/80 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)]">
        <div className="h-20 max-w-7xl mx-auto px-margin flex items-center justify-between gap-gutter">
          <Link to="/" className="flex items-center gap-space-sm">
            <img alt="Smart TUN_MOVE Logo" className="h-12 w-25 object-contain" src={logo} />
            <span className="font-headline-sm text-headline-sm text-primary">Kari Win ?</span>
          </Link>
          <nav className="hidden lg:flex items-center gap-space-lg">
            <Link className="bg-primary-fixed text-on-primary-fixed rounded-lg px-3 py-1.5" to="/">Home</Link>
            {links.map(([to, text]) => <Link key={to} className="text-on-surface-variant hover:text-on-surface" to={to}>{text}</Link>)}
          </nav>
          <Link className="bg-primary text-on-primary px-space-md py-space-sm rounded-lg" to="/sign_in">Login</Link>
        </div>
      </header>

      <main className="w-full pt-20">
        <HeroCarousel />

       <section className="reveal w-full py-space-xl">
  <div className="max-w-7xl mx-auto px-margin">
    <div className="max-w-3xl mx-auto text-center mb-10">
      <span className={tag}>Discover</span>
      <h2 className={heading}>Life on the Road</h2>
      <div className="w-20 h-1.5 mx-auto my-5 rounded-full bg-gradient-to-r from-primary to-secondary" />
      <p className="text-lg leading-8 text-on-surface">
        <strong className="text-primary">Kari Win ?</strong> is a web platform for public bus
        transport in Tunisia that brings together passengers, drivers and administrators.
        Our goal is to make travel simpler, better organised and more transparent.
      </p>
    </div>

    <div className="grid grid-cols-1 md:grid-cols-3 gap-space-lg">
      {gallery.map(([image, title, text]) => (
        <figure key={title} className="gallery lift relative h-80 overflow-hidden rounded-3xl shadow-lg">
          <img src={image} alt={title} loading="lazy" className="w-full h-full object-cover" />
          <figcaption className="absolute inset-0 flex flex-col justify-end p-6 text-white bg-gradient-to-t from-black/75 to-transparent">
            <h3 className="text-2xl">{title}</h3>
            <p>{text}</p>
          </figcaption>
        </figure>
      ))}
    </div>

    <div className="grid grid-cols-1 md:grid-cols-3 gap-space-lg mt-10">
      {[
        ["person", "Passengers", "Explore lines and stops, check and print timetables, follow buses on the map and submit complaints."],
        ["badge", "Drivers", "Manage your profile, view your trips and bus, confirm stops, share your position and report delays or incidents."],
        ["admin_panel_settings", "Administrators", "Manage buses, drivers, lines, schedules and trips, and follow complaints and reports."],
      ].map(([icon, title, text]) => (
        <div key={title} className="lift rounded-2xl bg-surface-container-low p-6 text-center">
          <span className="material-symbols-outlined text-primary text-4xl">{icon}</span>
          <h3 className="font-title-lg mt-2">{title}</h3>
          <p className="mt-2 leading-6 text-on-surface-variant">{text}</p>
        </div>
      ))}
    </div>
  </div>
</section>
        {error && (
          <div role="alert" className="max-w-7xl mx-auto px-margin flex items-center justify-between gap-3">
            <p><strong>Server connection:</strong> {error}</p>
            <button type="button" onClick={() => window.location.reload()} className="rounded-lg bg-primary text-on-primary px-4 py-2">Try Again</button>
          </div>
        )}

        

        <section className="reveal w-full py-space-xl">
          <div className="max-w-7xl mx-auto px-margin">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-space-md mb-space-lg">
              <div>
                <span className={tag}>01 / Real-Time Cartography</span>
                <h2 className={heading}>Live Bus Map — Greater Tunis</h2>
                <p className="text-on-surface-variant mt-2">Select a bus to view its details.</p>
              </div>
              <Link className="text-primary hover:underline" to="/map">Open Full Live Map →</Link>
            </div>
            {loading || !activeBuses.length ? <div className={empty}>{loading ? "Loading buses…" : "No buses to display at the moment."}</div> : (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg">
                <div className="lg:col-span-8 rounded-xl overflow-hidden min-h-[300px] bg-cover bg-center relative" style={{ backgroundImage: `url(${bus_tunis})` }}>
                  <div className="absolute inset-0 bg-primary/15" />
                  <div className="relative z-10 p-5 flex flex-wrap gap-3">
                    {activeBuses.slice(0, 12).map((b) => (
                      <button key={b._id} type="button" onClick={() => setBus(b)} className={`px-3 py-2 rounded-full shadow-lg flex items-center gap-2 hover:scale-105 transition ${bus?._id === b._id ? "bg-primary text-on-primary" : "bg-white text-primary"}`}>
                        <span className="material-symbols-outlined text-[18px]">directions_bus</span>{b.registrationNumber || b.label || "Bus"}
                      </button>
                    ))}
                  </div>
                  <p className="absolute bottom-4 left-4 right-4 rounded-lg bg-white/90 p-3 text-sm">The detailed map is available in the Live Map section.</p>
                </div>
                {bus && (
                  <div className="lg:col-span-4 bg-surface-container-low rounded-xl p-space-lg shadow-sm flex flex-col gap-space-md">
                    <div className="flex justify-between gap-2">
                      <span className="text-on-surface-variant uppercase">Selected Vehicle</span>
                      <span className="px-2.5 py-1 rounded-full bg-primary-fixed text-on-primary-fixed text-xs">{BUS_STATUS[bus.status] || "Unknown status"}</span>
                    </div>
                    <h3 className="font-title-lg">{bus.label || bus.registrationNumber}</h3>
                    <p className={muted}>{bus.registrationNumber} • {bus.capacity ? `${bus.capacity} seats` : "Capacity not specified"}</p>
                    <div className="bg-surface-container-lowest rounded-lg p-space-md">
                           <p className={`${muted} mt-2`}>Last position: {bus.currentLocation?.latitude != null ? `${bus.currentLocation.latitude}, ${bus.currentLocation.longitude}` : "Not available"}</p>
                    </div>
                    <Link className={button} to="/map">Open Full Live Map</Link>
                  </div>
                )}
              </div>
            )}
          </div>
        </section>

        <section className="reveal w-full py-space-xl bg-surface-container-low">
          <div className="max-w-7xl mx-auto px-margin">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-space-md mb-space-lg">
              <div><span className={tag}>02 / Live Schedule</span><h2 className={heading}>Next Bus Departures</h2></div>
              <Link className="text-primary hover:underline" to="/lines">View All Lines →</Link>
            </div>
            <div className="bg-surface-container-lowest rounded-xl shadow-sm overflow-hidden">
              <div className="hidden md:grid grid-cols-12 gap-space-md px-space-lg py-space-md bg-surface-container text-on-surface-variant text-xs uppercase">
                <div className="col-span-2">Bus Line</div><div className="col-span-3">Departure Stop</div><div className="col-span-3">Destination</div><div className="col-span-2">Departure</div><div className="col-span-2 text-right">Status</div>
              </div>
              {loading || !data.departures.length ? <p className="p-6 text-center">{loading ? "Loading next departures…" : "No scheduled departures at the moment."}</p> : data.departures.slice(0, 8).map((trip, i) => {
                const l = typeof trip.line === "object" ? trip.line : data.lines.find((x) => x._id === trip.line);
                return (
                  <div key={trip._id || i} className="grid grid-cols-1 md:grid-cols-12 gap-space-md px-space-lg py-space-md items-center border-t border-outline/10">
                    <div className="md:col-span-2"><span className="inline-flex px-3 py-1 rounded-lg bg-primary text-on-primary">{lineCode(l)}</span></div>
                    <div className="md:col-span-3">{origin(l)}</div>
                    <div className="md:col-span-3 text-on-surface-variant">{destination(l)}</div>
                    <div className="md:col-span-2 text-primary">{formatTime(trip.departureTime)}</div>
                    <div className="md:col-span-2 md:text-right"><span className={`inline-flex px-3 py-1 rounded-full text-xs ${trip.status === "delayed" ? "bg-error-container text-on-error-container" : "bg-primary-fixed text-on-primary-fixed"}`}>{TRIP_STATUS[trip.status] || "Not specified"}</span></div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <section className="reveal w-full py-space-xl" id="journey-planner-section">
          <div className="max-w-7xl mx-auto px-margin">
            <span className={tag}>03 / Route Architecture</span>
            <h2 className={heading}>Explore Bus Lines</h2>
            <p className="text-on-surface-variant mt-2 mb-space-lg">Choose a line to discover its route and stops.</p>
            {loading || !activeLines.length ? <div className={empty}>{loading ? "Loading lines…" : "No active lines at the moment."}</div> : (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-xl items-start">
                <div className="lg:col-span-5 bg-surface-container-low rounded-xl p-space-lg">
                  <label className="block text-on-surface-variant mb-2" htmlFor="home-line-select">Select a line</label>
                  <select id="home-line-select" value={line?._id || ""} onChange={(e) => setLine(activeLines.find((l) => l._id === e.target.value))} className="w-full rounded-lg bg-surface-container-lowest border border-outline/20 p-3 mb-5">
                    {activeLines.map((l) => <option key={l._id} value={l._id}>{l.code} — {l.name}</option>)}
                  </select>
                  <h3 className="font-headline-md mb-4">Line {line?.code} • {line?.name}</h3>
                  <div className="relative pl-6 flex flex-col gap-space-lg">
                    <div className="absolute left-[11px] top-2 bottom-2 w-0.5 bg-primary" />
                    {(line?.stops || []).map((stop, i) => (
                      <div key={stop._id || i} className="relative">
                        <span className="absolute -left-[19px] top-2 w-3 h-3 rounded-full bg-primary" />
                        <p className="font-title-md">{stop.name || "Stop"}</p>
                        <p className={muted}>{stop.address || "Line stop"}</p>
                      </div>
                    ))}
                    {!line?.stops?.length && <p className="text-on-surface-variant">No stops are listed for this line.</p>}
                  </div>
                </div>
                <div className="lg:col-span-7 bg-surface-container-lowest rounded-xl p-space-lg shadow-md">
                  <span className={tag}>Selected Route</span>
                  <h3 className="font-headline-md mt-2">{line ? `${origin(line)} → ${destination(line)}` : "No line selected"}</h3>
                  <div className="grid grid-cols-2 gap-4 bg-surface-container-low rounded-lg p-space-md my-space-lg">
                    <div><p className={muted}>Number of Stops</p><p className="font-title-lg text-primary">{line?.stops?.length || 0}</p></div>
                    <div><p className={muted}>Line Status</p><p className="font-title-lg text-secondary">{line?.isActive === false ? "Inactive" : "Active"}</p></div>
                  </div>
                  <Link className={button} to="/lines">View Line Details <span className="material-symbols-outlined text-[18px]">arrow_forward</span></Link>
                </div>
              </div>
            )}
          </div>
        </section>

        <section className="reveal w-full py-space-xl bg-surface-container-low">
          <div className="max-w-7xl mx-auto px-margin grid grid-cols-1 lg:grid-cols-2 gap-space-xl items-center">
            <div>
              <span className={tag}>04 / Contactless Mobility</span>
              <h2 className={`${heading} mb-space-md`}>Digital Tickets, Instant Boarding</h2>
              <p className="font-body-lg text-on-surface-variant mb-space-lg">Buy your bus ticket online and find your tickets in your account.</p>
              <Link className={`${button} w-fit`} to="/ticker"><span className="material-symbols-outlined text-[18px]">qr_code_2</span>Buy Digital Ticket</Link>
            </div>
            <div className="w-full max-w-md mx-auto bg-primary text-on-primary rounded-xl p-space-lg shadow-xl">
              <div className="flex items-center justify-between mb-space-md"><span className="font-headline-sm">Smart TUN_MOVE</span><span className="px-3 py-1 rounded-full bg-primary-fixed text-on-primary-fixed text-xs">E-Ticket</span></div>
              <div className="bg-surface-container-lowest text-on-surface rounded-lg p-space-md flex items-center justify-between gap-space-md">
                <div><p className={muted}>Your next trip</p><p className="font-title-lg text-primary mt-2">Simple. Fast. Digital.</p><p className={`${muted} mt-2`}>Your ticket and QR code will appear after purchase.</p></div>
                <span className="material-symbols-outlined text-primary text-[76px]">qr_code_2</span>
              </div>
            </div>
          </div>
        </section>

     <section className="reveal w-full py-space-xl bg-surface-container-low">
          <div className="max-w-7xl mx-auto px-margin text-center">
            <span className={tag}>Simple Steps</span>
            <h2 className={`${heading} mb-space-lg`}>How It Works</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-space-lg">
              {steps.map(([icon, title, text], i) => (
                <div key={title} className="lift relative bg-surface-container-lowest rounded-3xl p-8 shadow-sm">
                  <span className="absolute top-4 right-5 text-5xl text-primary/15">0{i + 1}</span>
                  <span className="material-symbols-outlined anim-float text-primary text-5xl" style={{ animationDelay: `${i * 0.4}s` }}>{icon}</span>
                  <h3 className="font-title-lg mt-4">{title}</h3>
                  <p className="text-on-surface-variant mt-2">{text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
<section className="reveal w-full py-space-xl">
          <div className="max-w-7xl mx-auto px-margin grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-space-lg">
            {stats.map(([icon, title, value, text]) => (
              <div key={title} className="lift bg-surface-container-low rounded-xl p-space-lg">
                <span className="material-symbols-outlined text-primary text-[28px]">{icon}</span>
                <p className="font-headline-lg text-primary">{value}</p>
                <p className="font-title-md mt-space-xs">{title}</p>
                <p className={muted}>{text}</p>
              </div>
            ))}
          </div>
        </section>
     
        <section className="reveal w-full py-space-xl bg-surface-container-low">
          <div className="max-w-3xl mx-auto px-margin">
            <div className="text-center mb-space-lg">
              <span className={tag}>Help Center</span>
              <h2 className={heading}>Frequently Asked Questions</h2>
            </div>
            <div className="space-y-3">
              {faqs.map(([question, answer]) => (
                <details key={question} className="group bg-surface-container-lowest rounded-2xl p-5 shadow-sm">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-title-md">
                    {question}
                    <span className="material-symbols-outlined text-primary transition-transform group-open:rotate-180">expand_more</span>
                  </summary>
                  <p className="anim-up mt-3 text-on-surface-variant">{answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

         </main>

      <footer className="w-full bg-surface-container-low bg-red py-space-xl">
        <div className="max-w-7xl mx-auto px-margin grid grid-cols-1 md:grid-cols-3 gap-space-lg">
          <div><p className="font-headline-sm text-primary mb-space-sm">Smart TUN_MOVE</p><p className="text-on-surface-variant">A smart platform dedicated to public bus transport in Tunisia.</p></div>
          <div><h4 className="font-title-md mb-space-sm">Transit Network</h4><ul className="space-y-space-xs">{links.map(([to, text]) => <li key={to}><Link className="text-on-surface-variant hover:text-on-surface" to={to}>{text}</Link></li>)}</ul></div>
          <div><h4 className="font-title-md mb-space-sm">Contact</h4><p className="text-on-surface-variant">Tunisia</p><p className="text-on-surface-variant mt-space-xs">contact@tunmove.tn</p></div>
        </div>
        <p className="mt-space-lg text-center text-sm text-on-surface-variant">© {new Date().getFullYear()} Smart TUN_MOVE. All rights reserved.</p>
      </footer>
    </div>
  );
}