import useLegacy from '../useLegacy';
import logo from '../assets/logo.png'
import { Link, NavLink, useNavigate } from 'react-router-dom';


const script = "\n  (function() {\n    const searchInput = document.getElementById('roster-search');\n    const tbody = document.getElementById('roster-tbody');\n    if (searchInput && tbody) {\n      searchInput.addEventListener('input', function(e) {\n        const q = e.target.value.toLowerCase();\n        const rows = tbody.querySelectorAll('tr');\n        rows.forEach(row => {\n          const text = row.textContent.toLowerCase();\n          row.style.display = text.includes(q) ? '' : 'none';\n        });\n      });\n    }\n\n    const filterBtns = document.querySelectorAll('.map-filter-btn');\n    filterBtns.forEach(btn => {\n      btn.addEventListener('click', function() {\n        filterBtns.forEach(b => {\n          b.classList.remove('bg-primary', 'text-on-primary');\n          b.classList.add('text-on-surface-variant');\n        });\n        this.classList.add('bg-primary', 'text-on-primary');\n        this.classList.remove('text-on-surface-variant');\n      });\n    });\n\n    const syncBtn = document.getElementById('btn-refresh-telemetry');\n    const activeBusesEl = document.getElementById('stat-active-buses');\n    if (syncBtn && activeBusesEl) {\n      syncBtn.addEventListener('click', function() {\n        const icon = this.querySelector('.material-symbols-outlined');\n        icon.classList.add('animate-spin');\n        setTimeout(() => {\n          icon.classList.remove('animate-spin');\n          activeBusesEl.textContent = '344';\n        }, 600);\n      });\n    }\n  })();\n";
export function LogoutButton() {
  const navigate = useNavigate();
  const logout = () => {
    ['token', 'role', 'chauffeur'].forEach((k) => localStorage.removeItem(k));
    navigate('/sign_in', { replace: true });
  };
  return (
    <button type="button" onClick={logout} className="mt-auto m-space-md flex items-center px-space-md py-space-sm rounded-lg font-label-lg text-label-lg text-error hover:bg-error-container">
      <span className="material-symbols-outlined mr-space-sm text-[20px]">logout</span>Déconnexion
    </button>
  );
}
export default function Dashboard() {
  useLegacy(script);
  return (
    <div className={"bg-surface font-body-md text-body-md text-on-surface min-h-screen"}>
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
      
    <div className={"pl-64"}>
<header className={"fixed top-0 left-64 right-0 h-16 bg-surface/80 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)] z-40 px-space-xl flex items-center justify-between"}><span className={"font-title-md text-title-md text-on-surface-variant"}>Operations Console</span><div className={"flex items-center gap-space-md"}><a className={"font-label-lg text-label-lg text-on-surface-variant hover:text-on-surface transition-colors"} data-path={"passenger-portal"} href={"#"}>Passenger View</a><div className={"w-8 h-8 rounded-full bg-primary flex items-center justify-center"}><span className={"material-symbols-outlined text-on-primary text-[18px]"}>person</span></div></div></header><main className={"relative pt-16 bg-surface px-space-xl py-space-lg"}><div className={"flex flex-col w-full gap-space-xl pb-space-xl"}>
<section className={"flex flex-col lg:flex-row lg:items-end justify-between gap-space-md"}>
<div>
<div className={"flex items-center gap-space-sm mb-space-xs"}>
<span className={"w-2 h-2 rounded-full bg-secondary animate-pulse"}></span>
<span className={"font-label-sm text-label-sm uppercase tracking-widest text-on-surface-variant"}>Greater Tunis Transit Authority • Live Command</span>
</div>
<h1 className={"font-headline-lg text-headline-lg text-on-surface"}>Fleet & Operations</h1>
</div>
<div className={"flex flex-wrap items-center gap-space-sm"}>
<button className={"flex items-center gap-space-xs px-space-md py-space-sm rounded-lg bg-surface-container-low hover:bg-surface-container-high text-on-surface font-label-lg text-label-lg transition-colors shadow-sm"} id={"btn-refresh-telemetry"} type={"button"}>
<span className={"material-symbols-outlined text-[18px]"}>sync</span>
<span>Sync Telemetry</span>
</button>
<button className={"flex items-center gap-space-xs px-space-md py-space-sm rounded-lg bg-primary text-on-primary hover:bg-primary-container font-label-lg text-label-lg transition-colors shadow-sm"} type={"button"}>
<span className={"material-symbols-outlined text-[18px]"}>add</span>
<span>Dispatch Unit</span>
</button>
</div>
</section>
<section className={"grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-space-md"}>
<div className={"bg-surface-container-lowest rounded-xl p-space-lg shadow-sm flex flex-col justify-between relative overflow-hidden"}>
<div className={"flex items-start justify-between"}>
<span className={"font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant"}>Active Buses</span>
<span className={"material-symbols-outlined text-primary text-[22px]"} style={{"fontVariationSettings": "'FILL' 1"}}>directions_bus</span>
</div>
<div className={"mt-space-md flex items-baseline gap-space-sm"}>
<span className={"font-headline-lg text-headline-lg text-on-surface"} id={"stat-active-buses"}>342</span>
<span className={"font-label-sm text-label-sm px-space-sm py-0.5 rounded-full bg-primary-fixed text-on-primary-fixed"}>+12 vs avg</span>
</div>
<div className={"mt-space-md w-full bg-surface-container rounded-full h-1.5 overflow-hidden"}>
<div className={"bg-primary h-full rounded-full transition-all duration-700"} style={{"width": "88%"}}></div>
</div>
<span className={"mt-space-xs font-label-sm text-label-sm text-on-surface-variant"}>88% of 388 total fleet</span>
</div>
<div className={"bg-primary text-on-primary rounded-xl p-space-lg shadow-md flex flex-col justify-between relative overflow-hidden"}>
<div className={"flex items-start justify-between"}>
<span className={"font-label-sm text-label-sm uppercase tracking-wider text-on-primary-container"}>On-Time Rate</span>
<span className={"material-symbols-outlined text-primary-fixed text-[22px]"}>schedule</span>
</div>
<div className={"mt-space-md flex items-center justify-between"}>
<div>
<span className={"font-headline-lg text-headline-lg text-on-primary"}>94.2%</span>
<p className={"font-label-sm text-label-sm text-primary-fixed mt-space-xs"}>+1.8% this week</p>
</div>
<svg className={"w-14 h-14 text-primary-fixed -rotate-90"} viewBox={"0 0 36 36"}>
<circle cx={"18"} cy={"18"} fill={"none"} r={"15.5"} stroke={"currentColor"} strokeOpacity={"0.2"} strokeWidth={"3"}></circle>
<circle cx={"18"} cy={"18"} fill={"none"} r={"15.5"} stroke={"currentColor"} strokeDasharray={"97.4"} strokeDashoffset={"5.6"} strokeLinecap={"round"} strokeWidth={"3"}></circle>
</svg>
</div>
</div>
<div className={"bg-surface-container-lowest rounded-xl p-space-lg shadow-sm flex flex-col justify-between"}>
<div className={"flex items-start justify-between"}>
<span className={"font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant"}>Daily Passengers</span>
<span className={"material-symbols-outlined text-secondary text-[22px]"}>groups</span>
</div>
<div className={"mt-space-md flex items-baseline justify-between gap-space-sm"}>
<span className={"font-headline-lg text-headline-lg text-on-surface"}>128,450</span>
</div>
<div className={"mt-space-sm flex items-end gap-1 h-8 text-primary"}>
<div className={"w-full bg-primary/20 rounded-t h-3"}></div>
<div className={"w-full bg-primary/35 rounded-t h-5"}></div>
<div className={"w-full bg-primary/50 rounded-t h-4"}></div>
<div className={"w-full bg-primary/70 rounded-t h-6"}></div>
<div className={"w-full bg-primary/85 rounded-t h-7"}></div>
<div className={"w-full bg-primary rounded-t h-8"}></div>
<div className={"w-full bg-secondary rounded-t h-6"}></div>
</div>
<span className={"mt-space-xs font-label-sm text-label-sm text-on-surface-variant"}>Peak hour: 08:15 AM</span>
</div>
<div className={"bg-surface-container-low rounded-xl p-space-lg shadow-sm flex flex-col justify-between"}>
<div className={"flex items-start justify-between"}>
<span className={"font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant"}>Open Complaints</span>
<span className={"material-symbols-outlined text-error text-[22px]"}>report_problem</span>
</div>
<div className={"mt-space-md flex items-baseline gap-space-sm"}>
<span className={"font-headline-lg text-headline-lg text-on-surface"}>14</span>
<span className={"font-label-sm text-label-sm px-space-sm py-0.5 rounded-full bg-error-container text-on-error-container"}>3 Urgent</span>
</div>
<p className={"mt-space-md font-body-md text-body-md text-on-surface-variant"}>{"Avg. resolution time: "}<strong className={"text-on-surface"}>42 mins</strong></p>
</div>
</section>
<section className={"grid grid-cols-1 lg:grid-cols-12 gap-space-lg items-stretch"}>
<div className={"lg:col-span-8 bg-surface-container-lowest rounded-xl shadow-md overflow-hidden relative min-h-[420px] flex flex-col justify-between"}>
<div className={"absolute inset-0 w-full h-full bg-cover bg-center"} data-location={"Tunis, Tunisia"} style={{"backgroundImage": "url('https://lh3.googleusercontent.com/aida-public/AB6AXuBugL15dWG7S_x-nZhU-nPB93RUL2OrlMSDH94HBKDFp1-Qf9MI290i4OBFb4kCT4sUKfW4pYNUCrCorh-RY_QDgeLWWkW0Xi3M9SrkWc7KLla7Hlf9ysrusDb1PG4hhKjyeFUdfevuim3m0MmSayU5Uo__7OzIFzfpjg5BUnmtNbxmVkwGwuWaEZLfRg2LBn_HW07cdeQ4c0PVSKunrLIMf1d9mhjmjMSzROQRlEg')"}}></div>
<div className={"absolute inset-0 bg-gradient-to-t from-on-surface/55 via-transparent to-on-surface/20 pointer-events-none"}></div>
<svg className={"absolute inset-0 w-full h-full pointer-events-none"} preserveAspectRatio={"none"} viewBox={"0 0 800 420"}>
<path d={"M 110 290 Q 270 210 420 220 T 700 130"} fill={"none"} stroke={"#1b4d3e"} strokeDasharray={"8 6"} strokeLinecap={"round"} strokeWidth={"4"}></path>
<path d={"M 180 90 Q 350 180 430 230 T 630 340"} fill={"none"} stroke={"#a23e18"} strokeLinecap={"round"} strokeWidth={"4"}></path>
</svg>
<div className={"relative z-10 p-space-lg flex flex-wrap items-center justify-between gap-space-sm"}>
<div className={"bg-surface/90 backdrop-blur-md px-space-md py-space-sm rounded-lg shadow-sm flex items-center gap-space-sm"}>
<span className={"w-2.5 h-2.5 rounded-full bg-primary animate-ping"}></span>
<span className={"font-title-md text-title-md text-on-surface"}>Greater Tunis Live Fleet</span>
</div>
<div className={"flex items-center gap-space-xs bg-surface/90 backdrop-blur-md px-space-sm py-space-xs rounded-lg shadow-sm"}>
<button className={"map-filter-btn px-space-sm py-1 rounded-md bg-primary text-on-primary font-label-sm text-label-sm transition-colors"} data-filter={"all"} type={"button"}>All (342)</button>
<button className={"map-filter-btn px-space-sm py-1 rounded-md text-on-surface-variant hover:bg-surface-container font-label-sm text-label-sm transition-colors"} data-filter={"ontime"} type={"button"}>On-Time (322)</button>
<button className={"map-filter-btn px-space-sm py-1 rounded-md text-on-surface-variant hover:bg-surface-container font-label-sm text-label-sm transition-colors"} data-filter={"delayed"} type={"button"}>Delayed (20)</button>
</div>
</div>
<div className={"relative z-10 pointer-events-none flex-1"}>
<div className={"absolute top-[46%] left-[51%] bg-primary text-on-primary px-space-sm py-1 rounded-full shadow-lg flex items-center gap-1 font-label-sm text-label-sm"}>
<span className={"material-symbols-outlined text-[14px]"}>directions_bus</span>
<span>TN-104 • L4</span>
</div>
<div className={"absolute top-[28%] left-[74%] bg-primary text-on-primary px-space-sm py-1 rounded-full shadow-lg flex items-center gap-1 font-label-sm text-label-sm"}>
<span className={"material-symbols-outlined text-[14px]"}>directions_bus</span>
<span>TN-218 • L12</span>
</div>
<div className={"absolute top-[64%] left-[26%] bg-secondary text-on-secondary px-space-sm py-1 rounded-full shadow-lg flex items-center gap-1 font-label-sm text-label-sm"}>
<span className={"material-symbols-outlined text-[14px]"}>warning</span>
<span>TN-089 • +6m</span>
</div>
</div>
<div className={"relative z-10 p-space-lg flex flex-wrap items-center justify-between gap-space-md"}>
<div className={"bg-surface/95 backdrop-blur-md rounded-xl p-space-md shadow-md flex items-center gap-space-lg"}>
<div>
<span className={"font-label-sm text-label-sm text-on-surface-variant block"}>Active Corridors</span>
<span className={"font-title-md text-title-md text-on-surface"}>18 Lines Operational</span>
</div>
<div className={"h-8 w-px bg-surface-variant"}></div>
<div>
<span className={"font-label-sm text-label-sm text-on-surface-variant block"}>Central Hub</span>
<span className={"font-title-md text-title-md text-on-surface"}>Place Barcelone</span>
</div>
</div>
</div>
</div>
<div className={"lg:col-span-4 bg-surface-container-low rounded-xl p-space-lg shadow-sm flex flex-col justify-between gap-space-md"}>
<div>
<span className={"font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant"}>Corridor Health</span>
<h2 className={"font-headline-sm text-headline-sm text-on-surface mt-space-xs"}>Priority Lines</h2>
</div>
<div className={"flex flex-col gap-space-sm"}>
<div className={"bg-surface-container-lowest rounded-lg p-space-md shadow-sm flex items-center justify-between"}>
<div className={"flex items-center gap-space-sm min-w-0"}>
<span className={"px-space-sm py-1 rounded-md bg-primary text-on-primary font-label-lg text-label-lg"}>L4</span>
<div className={"min-w-0"}>
<p className={"font-title-md text-title-md text-on-surface truncate"}>Tunis Marine → La Marsa</p>
<p className={"font-label-sm text-label-sm text-on-surface-variant"}>24 units • 4 min headway</p>
</div>
</div>
<span className={"font-label-sm text-label-sm text-primary font-semibold"}>97%</span>
</div>
<div className={"bg-surface-container-lowest rounded-lg p-space-md shadow-sm flex items-center justify-between"}>
<div className={"flex items-center gap-space-sm min-w-0"}>
<span className={"px-space-sm py-1 rounded-md bg-primary text-on-primary font-label-lg text-label-lg"}>L12</span>
<div className={"min-w-0"}>
<p className={"font-title-md text-title-md text-on-surface truncate"}>Barcelone → Ariana Nord</p>
<p className={"font-label-sm text-label-sm text-on-surface-variant"}>18 units • 6 min headway</p>
</div>
</div>
<span className={"font-label-sm text-label-sm text-primary font-semibold"}>95%</span>
</div>
<div className={"bg-surface-container-lowest rounded-lg p-space-md shadow-sm flex items-center justify-between"}>
<div className={"flex items-center gap-space-sm min-w-0"}>
<span className={"px-space-sm py-1 rounded-md bg-secondary text-on-secondary font-label-lg text-label-lg"}>L20</span>
<div className={"min-w-0"}>
<p className={"font-title-md text-title-md text-on-surface truncate"}>Bab Alioua → Ben Arous</p>
<p className={"font-label-sm text-label-sm text-on-surface-variant"}>14 units • Traffic delay</p>
</div>
</div>
<span className={"font-label-sm text-label-sm text-secondary font-semibold"}>81%</span>
</div>
</div>
<div className={"bg-surface-container rounded-lg p-space-md flex items-center justify-between"}>
<div className={"flex items-center gap-space-sm"}>
<span className={"material-symbols-outlined text-primary"}>ev_station</span>
<span className={"font-body-md text-body-md text-on-surface"}>Electric Fleet Charge</span>
</div>
<span className={"font-title-md text-title-md text-primary"}>78% Avg</span>
</div>
</div>
</section>
<section className={"bg-surface-container-lowest rounded-xl p-space-lg shadow-sm"}>
<div className={"flex flex-col sm:flex-row sm:items-center justify-between gap-space-md mb-space-lg"}>
<div>
<span className={"font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant"}>Dispatch & Roster</span>
<h2 className={"font-headline-sm text-headline-sm text-on-surface"}>Bus Lines, Schedule & Trip Assignment</h2>
</div>
<div className={"flex items-center gap-space-sm"}>
<input className={"px-space-md py-space-sm rounded-lg bg-surface-container-low text-on-surface font-body-md text-body-md placeholder:text-on-surface-variant focus:outline-none focus:bg-surface-container"} id={"roster-search"} placeholder={"Search Bus ID or Driver..."} type={"text"} />
</div>
</div>
<div className={"overflow-x-auto"}>
<table className={"w-full text-left border-collapse"}>
<thead>
<tr className={"text-on-surface-variant font-label-sm text-label-sm uppercase tracking-wider bg-surface-container-low"}>
<th className={"py-space-sm px-space-md rounded-l-lg"}>Bus ID</th>
<th className={"py-space-sm px-space-md"}>Driver</th>
<th className={"py-space-sm px-space-md"}>Assigned Line</th>
<th className={"py-space-sm px-space-md"}>Next Departure</th>
<th className={"py-space-sm px-space-md"}>Status</th>
<th className={"py-space-sm px-space-md rounded-r-lg text-right"}>Quick Actions</th>
</tr>
</thead>
<tbody className={"font-body-md text-body-md text-on-surface"} id={"roster-tbody"}>
<tr className={"hover:bg-surface-container-low/60 transition-colors"}>
<td className={"py-space-md px-space-md font-title-md text-title-md"}>TN-104</td>
<td className={"py-space-md px-space-md"}>Karim Ben Salah</td>
<td className={"py-space-md px-space-md"}>
<span className={"px-space-sm py-0.5 rounded bg-primary-fixed text-on-primary-fixed font-label-sm text-label-sm"}>Line 4 • La Marsa</span>
</td>
<td className={"py-space-md px-space-md text-on-surface-variant"}>10:45 AM</td>
<td className={"py-space-md px-space-md"}>
<span className={"inline-flex items-center gap-1 px-space-sm py-0.5 rounded-full bg-primary-fixed text-on-primary-fixed font-label-sm text-label-sm"}>On Route</span>
</td>
<td className={"py-space-md px-space-md text-right"}>
<button className={"p-1.5 rounded-lg hover:bg-surface-container text-on-surface-variant hover:text-primary transition-colors"} title={"Track"} type={"button"}><span className={"material-symbols-outlined text-[18px]"}>my_location</span></button>
<button className={"p-1.5 rounded-lg hover:bg-surface-container text-on-surface-variant hover:text-primary transition-colors"} title={"Message"} type={"button"}><span className={"material-symbols-outlined text-[18px]"}>chat</span></button>
</td>
</tr>
<tr className={"hover:bg-surface-container-low/60 transition-colors"}>
<td className={"py-space-md px-space-md font-title-md text-title-md"}>TN-218</td>
<td className={"py-space-md px-space-md"}>Amira Trabelsi</td>
<td className={"py-space-md px-space-md"}>
<span className={"px-space-sm py-0.5 rounded bg-primary-fixed text-on-primary-fixed font-label-sm text-label-sm"}>Line 12 • Ariana</span>
</td>
<td className={"py-space-md px-space-md text-on-surface-variant"}>10:50 AM</td>
<td className={"py-space-md px-space-md"}>
<span className={"inline-flex items-center gap-1 px-space-sm py-0.5 rounded-full bg-primary-fixed text-on-primary-fixed font-label-sm text-label-sm"}>On Route</span>
</td>
<td className={"py-space-md px-space-md text-right"}>
<button className={"p-1.5 rounded-lg hover:bg-surface-container text-on-surface-variant hover:text-primary transition-colors"} title={"Track"} type={"button"}><span className={"material-symbols-outlined text-[18px]"}>my_location</span></button>
<button className={"p-1.5 rounded-lg hover:bg-surface-container text-on-surface-variant hover:text-primary transition-colors"} title={"Message"} type={"button"}><span className={"material-symbols-outlined text-[18px]"}>chat</span></button>
</td>
</tr>
<tr className={"hover:bg-surface-container-low/60 transition-colors"}>
<td className={"py-space-md px-space-md font-title-md text-title-md"}>TN-089</td>
<td className={"py-space-md px-space-md"}>Youssef Gharbi</td>
<td className={"py-space-md px-space-md"}>
<span className={"px-space-sm py-0.5 rounded bg-secondary-fixed text-on-secondary-fixed font-label-sm text-label-sm"}>Line 20 • Ben Arous</span>
</td>
<td className={"py-space-md px-space-md text-on-surface-variant"}>10:38 AM</td>
<td className={"py-space-md px-space-md"}>
<span className={"inline-flex items-center gap-1 px-space-sm py-0.5 rounded-full bg-secondary-fixed text-on-secondary-fixed font-label-sm text-label-sm"}>Delayed +6m</span>
</td>
<td className={"py-space-md px-space-md text-right"}>
<button className={"p-1.5 rounded-lg hover:bg-surface-container text-on-surface-variant hover:text-secondary transition-colors"} title={"Reroute"} type={"button"}><span className={"material-symbols-outlined text-[18px]"}>alt_route</span></button>
<button className={"p-1.5 rounded-lg hover:bg-surface-container text-on-surface-variant hover:text-primary transition-colors"} title={"Message"} type={"button"}><span className={"material-symbols-outlined text-[18px]"}>chat</span></button>
</td>
</tr>
<tr className={"hover:bg-surface-container-low/60 transition-colors"}>
<td className={"py-space-md px-space-md font-title-md text-title-md"}>TN-311</td>
<td className={"py-space-md px-space-md"}>Mehdi Jaziri</td>
<td className={"py-space-md px-space-md"}>
<span className={"px-space-sm py-0.5 rounded bg-surface-container-high text-on-surface font-label-sm text-label-sm"}>Line 18 • Manouba</span>
</td>
<td className={"py-space-md px-space-md text-on-surface-variant"}>11:05 AM</td>
<td className={"py-space-md px-space-md"}>
<span className={"inline-flex items-center gap-1 px-space-sm py-0.5 rounded-full bg-surface-container-high text-on-surface-variant font-label-sm text-label-sm"}>Standby</span>
</td>
<td className={"py-space-md px-space-md text-right"}>
<button className={"p-1.5 rounded-lg hover:bg-surface-container text-on-surface-variant hover:text-primary transition-colors"} title={"Dispatch"} type={"button"}><span className={"material-symbols-outlined text-[18px]"}>play_arrow</span></button>
<button className={"p-1.5 rounded-lg hover:bg-surface-container text-on-surface-variant hover:text-primary transition-colors"} title={"Message"} type={"button"}><span className={"material-symbols-outlined text-[18px]"}>chat</span></button>
</td>
</tr>
</tbody>
</table>
</div>
</section>
<section className={"grid grid-cols-1 lg:grid-cols-12 gap-space-lg"}>
<div className={"lg:col-span-5 bg-surface-container-low rounded-xl p-space-lg shadow-sm flex flex-col justify-between gap-space-md"}>
<div>
<span className={"font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant"}>Revenue & Farebox</span>
<h2 className={"font-headline-sm text-headline-sm text-on-surface mt-space-xs"}>Ticket & Payment Summary</h2>
</div>
<div className={"bg-surface-container-lowest rounded-xl p-space-md shadow-sm"}>
<span className={"font-label-sm text-label-sm text-on-surface-variant"}>Today's Collected Revenue</span>
<div className={"flex items-baseline gap-space-sm mt-space-xs"}>
<span className={"font-headline-md text-headline-md text-primary"}>142,890 TND</span>
<span className={"font-label-sm text-label-sm text-primary"}>+6.4%</span>
</div>
</div>
<div className={"flex flex-col gap-space-sm"}>
<div className={"flex items-center justify-between text-body-md font-body-md"}>
<span className={"text-on-surface"}>Smart Card (TUN_PASS)</span>
<span className={"font-title-md text-title-md text-on-surface"}>64%</span>
</div>
<div className={"w-full bg-surface-container-high rounded-full h-2 overflow-hidden"}>
<div className={"bg-primary h-full rounded-full"} style={{"width": "64%"}}></div>
</div>
<div className={"flex items-center justify-between text-body-md font-body-md mt-space-xs"}>
<span className={"text-on-surface"}>Mobile QR & NFC</span>
<span className={"font-title-md text-title-md text-on-surface"}>28%</span>
</div>
<div className={"w-full bg-surface-container-high rounded-full h-2 overflow-hidden"}>
<div className={"bg-secondary h-full rounded-full"} style={{"width": "28%"}}></div>
</div>
<div className={"flex items-center justify-between text-body-md font-body-md mt-space-xs"}>
<span className={"text-on-surface"}>On-Board Cash</span>
<span className={"font-title-md text-title-md text-on-surface"}>8%</span>
</div>
<div className={"w-full bg-surface-container-high rounded-full h-2 overflow-hidden"}>
<div className={"bg-outline h-full rounded-full"} style={{"width": "8%"}}></div>
</div>
</div>
</div>
<div className={"lg:col-span-7 bg-surface-container-lowest rounded-xl p-space-lg shadow-sm flex flex-col justify-between gap-space-md"}>
<div className={"flex items-center justify-between"}>
<div>
<span className={"font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant"}>Passenger Feedback</span>
<h2 className={"font-headline-sm text-headline-sm text-on-surface mt-space-xs"}>Complaint Management Queue</h2>
</div>
<span className={"px-space-sm py-1 rounded-full bg-error-container text-on-error-container font-label-sm text-label-sm"}>14 Open</span>
</div>
<div className={"flex flex-col gap-space-sm"}>
<div className={"bg-surface-container-low rounded-lg p-space-md flex flex-col sm:flex-row sm:items-center justify-between gap-space-sm"}>
<div className={"min-w-0"}>
<div className={"flex items-center gap-space-sm"}>
<span className={"font-label-sm text-label-sm text-on-surface-variant"}>#CMP-4092</span>
<span className={"px-space-sm py-0.5 rounded-full bg-error-container text-on-error-container font-label-sm text-label-sm"}>Urgent</span>
</div>
<p className={"font-title-md text-title-md text-on-surface mt-space-xs truncate"}>AC malfunction reported on Line 20 (TN-089)</p>
</div>
<button className={"px-space-md py-space-xs rounded-lg bg-primary text-on-primary font-label-sm text-label-sm hover:bg-primary-container transition-colors shrink-0"} type={"button"}>Assign</button>
</div>
<div className={"bg-surface-container-low rounded-lg p-space-md flex flex-col sm:flex-row sm:items-center justify-between gap-space-sm"}>
<div className={"min-w-0"}>
<div className={"flex items-center gap-space-sm"}>
<span className={"font-label-sm text-label-sm text-on-surface-variant"}>#CMP-4089</span>
<span className={"px-space-sm py-0.5 rounded-full bg-secondary-fixed text-on-secondary-fixed font-label-sm text-label-sm"}>In Review</span>
</div>
<p className={"font-title-md text-title-md text-on-surface mt-space-xs truncate"}>Skipped stop at El Menzah 6 during morning peak</p>
</div>
<button className={"px-space-md py-space-xs rounded-lg bg-surface-container-high text-on-surface font-label-sm text-label-sm hover:bg-surface-variant transition-colors shrink-0"} type={"button"}>Review</button>
</div>
<div className={"bg-surface-container-low rounded-lg p-space-md flex flex-col sm:flex-row sm:items-center justify-between gap-space-sm"}>
<div className={"min-w-0"}>
<div className={"flex items-center gap-space-sm"}>
<span className={"font-label-sm text-label-sm text-on-surface-variant"}>#CMP-4084</span>
<span className={"px-space-sm py-0.5 rounded-full bg-primary-fixed text-on-primary-fixed font-label-sm text-label-sm"}>Resolved</span>
</div>
<p className={"font-title-md text-title-md text-on-surface mt-space-xs truncate"}>TUN_PASS NFC reader calibration at Place Barcelone</p>
</div>
<span className={"font-label-sm text-label-sm text-on-surface-variant shrink-0"}>Closed 18m ago</span>
</div>
</div>
</div>
</section>
<section className={"bg-surface-container-lowest rounded-xl p-space-lg shadow-sm"}>
<div className={"flex flex-col sm:flex-row sm:items-center justify-between gap-space-md mb-space-lg"}>
<div>
<span className={"font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant"}>Analytics & Reports</span>
<h2 className={"font-headline-sm text-headline-sm text-on-surface"}>Weekly Ridership vs. Delay Incidents</h2>
</div>
<div className={"flex items-center gap-space-md"}>
<div className={"flex items-center gap-space-xs"}>
<span className={"w-3 h-3 rounded-sm bg-primary"}></span>
<span className={"font-label-sm text-label-sm text-on-surface-variant"}>Ridership (k)</span>
</div>
<div className={"flex items-center gap-space-xs"}>
<span className={"w-3 h-3 rounded-sm bg-secondary"}></span>
<span className={"font-label-sm text-label-sm text-on-surface-variant"}>Delays</span>
</div>
</div>
</div>
<div className={"grid grid-cols-7 gap-space-sm items-end h-52 pt-space-md"}>
<div className={"flex flex-col items-center gap-space-xs h-full justify-end"}>
<div className={"w-full max-w-[40px] flex items-end gap-1 h-40"}>
<div className={"w-2/3 bg-primary rounded-t-md transition-all hover:opacity-85"} style={{"height": "78%"}}></div>
<div className={"w-1/3 bg-secondary rounded-t-md transition-all hover:opacity-85"} style={{"height": "18%"}}></div>
</div>
<span className={"font-label-sm text-label-sm text-on-surface-variant"}>Mon</span>
</div>
<div className={"flex flex-col items-center gap-space-xs h-full justify-end"}>
<div className={"w-full max-w-[40px] flex items-end gap-1 h-40"}>
<div className={"w-2/3 bg-primary rounded-t-md transition-all hover:opacity-85"} style={{"height": "85%"}}></div>
<div className={"w-1/3 bg-secondary rounded-t-md transition-all hover:opacity-85"} style={{"height": "14%"}}></div>
</div>
<span className={"font-label-sm text-label-sm text-on-surface-variant"}>Tue</span>
</div>
<div className={"flex flex-col items-center gap-space-xs h-full justify-end"}>
<div className={"w-full max-w-[40px] flex items-end gap-1 h-40"}>
<div className={"w-2/3 bg-primary rounded-t-md transition-all hover:opacity-85"} style={{"height": "92%"}}></div>
<div className={"w-1/3 bg-secondary rounded-t-md transition-all hover:opacity-85"} style={{"height": "22%"}}></div>
</div>
<span className={"font-label-sm text-label-sm text-on-surface-variant"}>Wed</span>
</div>
<div className={"flex flex-col items-center gap-space-xs h-full justify-end"}>
<div className={"w-full max-w-[40px] flex items-end gap-1 h-40"}>
<div className={"w-2/3 bg-primary rounded-t-md transition-all hover:opacity-85"} style={{"height": "88%"}}></div>
<div className={"w-1/3 bg-secondary rounded-t-md transition-all hover:opacity-85"} style={{"height": "16%"}}></div>
</div>
<span className={"font-label-sm text-label-sm text-on-surface-variant"}>Thu</span>
</div>
<div className={"flex flex-col items-center gap-space-xs h-full justify-end"}>
<div className={"w-full max-w-[40px] flex items-end gap-1 h-40"}>
<div className={"w-2/3 bg-primary rounded-t-md transition-all hover:opacity-85"} style={{"height": "96%"}}></div>
<div className={"w-1/3 bg-secondary rounded-t-md transition-all hover:opacity-85"} style={{"height": "28%"}}></div>
</div>
<span className={"font-label-sm text-label-sm text-on-surface-variant"}>Fri</span>
</div>
<div className={"flex flex-col items-center gap-space-xs h-full justify-end"}>
<div className={"w-full max-w-[40px] flex items-end gap-1 h-40"}>
<div className={"w-2/3 bg-primary rounded-t-md transition-all hover:opacity-85"} style={{"height": "62%"}}></div>
<div className={"w-1/3 bg-secondary rounded-t-md transition-all hover:opacity-85"} style={{"height": "10%"}}></div>
</div>
<span className={"font-label-sm text-label-sm text-on-surface-variant"}>Sat</span>
</div>
<div className={"flex flex-col items-center gap-space-xs h-full justify-end"}>
<div className={"w-full max-w-[40px] flex items-end gap-1 h-40"}>
<div className={"w-2/3 bg-primary rounded-t-md transition-all hover:opacity-85"} style={{"height": "48%"}}></div>
<div className={"w-1/3 bg-secondary rounded-t-md transition-all hover:opacity-85"} style={{"height": "8%"}}></div>
</div>
<span className={"font-label-sm text-label-sm text-on-surface-variant"}>Sun</span>
</div>
</div>
</section>
</div>
</main></div>
    </div>
  );
}
