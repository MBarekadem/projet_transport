import { Link } from 'react-router-dom';
import useLegacy from '../useLegacy';
import logo from '../assets/logo.png'
const script = "\n    // Role Switcher Interaction\n    document.querySelectorAll('.role-btn').forEach(btn => {\n      btn.addEventListener('click', () => {\n        document.querySelectorAll('.role-btn').forEach(b => {\n          b.classList.remove('bg-surface-container-lowest', 'text-primary', 'shadow-sm');\n          b.classList.add('text-on-surface-variant');\n        });\n        btn.classList.add('bg-surface-container-lowest', 'text-primary', 'shadow-sm');\n        btn.classList.remove('text-on-surface-variant');\n      });\n    });\n\n    // Corridor Filter Pills\n    document.querySelectorAll('.corridor-pill').forEach(pill => {\n      pill.addEventListener('click', () => {\n        document.querySelectorAll('.corridor-pill').forEach(p => {\n          p.classList.remove('bg-primary', 'text-on-primary');\n          p.classList.add('bg-surface-container-low', 'text-on-surface-variant');\n        });\n        pill.classList.add('bg-primary', 'text-on-primary');\n        pill.classList.remove('bg-surface-container-low', 'text-on-surface-variant');\n\n        const selected = pill.getAttribute('data-corridor');\n        document.querySelectorAll('.line-card').forEach(card => {\n          if (selected === 'all' || card.getAttribute('data-corridor') === selected) {\n            card.classList.remove('hidden');\n          } else {\n            card.classList.add('hidden');\n          }\n        });\n      });\n    });\n\n    // Search Filter\n    document.getElementById('lineSearchInput').addEventListener('input', (e) => {\n      const query = e.target.value.toLowerCase();\n      document.querySelectorAll('.line-card').forEach(card => {\n        const text = card.innerText.toLowerCase();\n        card.classList.toggle('hidden', !text.includes(query));\n      });\n    });\n\n    // Line Card Selection\n    document.querySelectorAll('.line-card').forEach(card => {\n      card.addEventListener('click', () => {\n        document.querySelectorAll('.line-card').forEach(c => {\n          c.classList.remove('border-primary');\n          c.classList.add('border-transparent');\n        });\n        card.classList.add('border-primary');\n        card.classList.remove('border-transparent');\n      });\n    });\n\n    // Timetable Tabs\n    const scheduleMeta = {\n      weekday: { first: '05:30', freq: 'Every 10 min', last: '23:30' },\n      saturday: { first: '06:00', freq: 'Every 15 min', last: '23:30' },\n      sunday: { first: '06:30', freq: 'Every 20 min', last: '22:30' }\n    };\n\n    document.querySelectorAll('.timetable-tab').forEach(tab => {\n      tab.addEventListener('click', () => {\n        document.querySelectorAll('.timetable-tab').forEach(t => {\n          t.classList.remove('bg-surface-container-lowest', 'text-primary', 'shadow-sm');\n          t.classList.add('text-on-surface-variant');\n          t.setAttribute('aria-selected', 'false');\n        });\n        tab.classList.add('bg-surface-container-lowest', 'text-primary', 'shadow-sm');\n        tab.classList.remove('text-on-surface-variant');\n        tab.setAttribute('aria-selected', 'true');\n\n        const key = tab.getAttribute('data-tab');\n        document.getElementById('firstBusTime').textContent = scheduleMeta[key].first;\n        document.getElementById('peakFrequency').textContent = scheduleMeta[key].freq;\n        document.getElementById('lastBusTime').textContent = scheduleMeta[key].last;\n      });\n    });\n  ";

export default function Lignes() {
  useLegacy(script);
  return (
    <div className={"bg-surface text-on-surface font-body-md text-body-md antialiased min-h-screen flex flex-col min-h-screen"}>

<header className={"fixed top-0 w-full z-50 bg-surface/80 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)]"}>
<div className={"h-20 max-w-7xl mx-auto px-margin flex items-center justify-between gap-gutter"}>
  <a href="accueil.jsx">   <div className={"flex items-center gap-space-sm"}>
    <img alt={"Smart TUN_MOVE Logo"} className={"h-12 w-25 object-contain"} src={logo} />
<span className={"font-headline-sm text-headline-sm text-primary tracking-tight"}>Kari Win ?</span>
</div></a>
<nav className={"hidden lg:flex items-center gap-space-lg"} data-active-classes={"bg-primary-fixed text-on-primary-fixed rounded-lg px-3 py-1.5"}>
<Link aria-current={"page"} className={"font-label-lg transition-colors bg-primary-fixed text-on-primary-fixed rounded-lg px-3 py-1.5"} data-path={"home"} to={"/"}>Home</Link>
<Link className={"font-label-lg text-label-lg text-on-surface-variant hover:text-on-surface transition-colors"} data-path={"live-map"} to={"/map"}>Live Map</Link>
<Link className={"font-label-lg text-label-lg text-on-surface-variant hover:text-on-surface transition-colors"} data-path={"lines-and-timetables"} to={"/lines"}>Lines & Timetables</Link>
<Link className={"font-label-lg text-label-lg text-on-surface-variant hover:text-on-surface transition-colors"} data-path={"digital-tickets"} to={"/ticker"}>Digital Tickets</Link></nav>
<div className={"flex items-center gap-space-sm"}>
<Link className={"font-label-lg text-label-lg bg-primary text-on-primary hover:bg-primary-container hover:text-on-primary-container px-space-md py-space-sm rounded-lg transition-colors"}  data-path={"login"} to={"/sign_in"}>Login</Link>
</div>
</div>
</header>

<main className={"flex-1 w-full max-w-7xl mx-auto px-6 py-8 space-y-8"}>
<section className={"flex flex-col lg:flex-row lg:items-end justify-between gap-6 pt-2"}>
<div className={"max-w-3xl space-y-3"}>
<div className={"inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary-fixed text-on-primary-fixed-variant text-label-sm font-label-sm"}>
<span className={"w-2 h-2 rounded-full bg-primary animate-pulse"}></span>{"\n          Greater Tunis Transit Network • Live Schedule Feed\n        "}</div>
<h1 className={"font-headline-lg text-headline-lg text-on-surface"}>{"\n          Lines & Timetables — Greater Tunis Network\n        "}</h1>
<p className={"font-body-lg text-body-lg text-on-surface-variant"}>{"\n          Explore 48 active urban and coastal bus corridors with real-time headways and scheduled departures.\n        "}</p>
</div>
<div className={"flex items-center gap-4 shrink-0"}>
<div className={"bg-surface-container-lowest rounded-xl px-4 py-3 ambient-shadow"}>
<div className={"font-label-sm text-label-sm text-on-surface-variant"}>Active Corridors</div>
<div className={"font-title-lg text-title-lg text-primary"}>48 Lines</div>
</div>
<div className={"bg-surface-container-lowest rounded-xl px-4 py-3 ambient-shadow"}>
<div className={"font-label-sm text-label-sm text-on-surface-variant"}>On-Time Rate</div>
<div className={"font-title-lg text-title-lg text-primary"}>94.2%</div>
</div>
</div>
</section>
<section className={"bg-surface-container-lowest rounded-xl p-4 ambient-shadow flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4"}>
<div className={"relative flex-1 max-w-md"}>
<span className={"material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-on-surface-variant text-[20px]"}>search</span>
<input className={"w-full pl-11 pr-4 py-2.5 rounded-lg bg-surface-container-low border border-outline-variant text-body-md font-body-md text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors"} id={"lineSearchInput"} placeholder={"Search by line number (e.g. 28A) or stop name..."} type={"text"} />
</div>
<div aria-label={"Corridor Filters"} className={"flex flex-wrap items-center gap-2"} role={"group"}>
<button className={"corridor-pill px-4 py-2 rounded-full bg-primary text-on-primary text-label-lg font-label-lg transition-all duration-200"} data-corridor={"all"} type={"button"}>{"\n          All Lines "}<span className={"ml-1 opacity-80"}>48</span>
</button>
<button className={"corridor-pill px-4 py-2 rounded-full bg-surface-container-low text-on-surface-variant hover:bg-surface-container text-label-lg font-label-lg transition-all duration-200"} data-corridor={"Coastal"} type={"button"}>{"\n          Coastal\n        "}</button>
<button className={"corridor-pill px-4 py-2 rounded-full bg-surface-container-low text-on-surface-variant hover:bg-surface-container text-label-lg font-label-lg transition-all duration-200"} data-corridor={"North"} type={"button"}>{"\n          North\n        "}</button>
<button className={"corridor-pill px-4 py-2 rounded-full bg-surface-container-low text-on-surface-variant hover:bg-surface-container text-label-lg font-label-lg transition-all duration-200"} data-corridor={"South"} type={"button"}>{"\n          South\n        "}</button>
<button className={"corridor-pill px-4 py-2 rounded-full bg-surface-container-low text-on-surface-variant hover:bg-surface-container text-label-lg font-label-lg transition-all duration-200"} data-corridor={"West"} type={"button"}>{"\n          West\n        "}</button>
<button className={"corridor-pill px-4 py-2 rounded-full bg-surface-container-low text-on-surface-variant hover:bg-surface-container text-label-lg font-label-lg transition-all duration-200"} data-corridor={"Express"} type={"button"}>{"\n          Express\n        "}</button>
</div>
</section>
<section className={"grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"}>
<div className={"lg:col-span-4 space-y-3"} id={"lineDirectory"}>
<div className={"flex items-center justify-between px-1 pb-1"}>
<h2 className={"font-title-md text-title-md text-on-surface"}>Featured Corridors</h2>
<span className={"font-label-sm text-label-sm text-on-surface-variant"}>5 of 48 shown</span>
</div>
<button className={"line-card w-full text-left bg-surface-container-lowest rounded-xl p-4 ambient-shadow border-2 border-primary transition-all duration-200"} data-corridor={"Coastal"} data-line={"28A"} type={"button"}>
<div className={"flex items-start justify-between gap-3"}>
<div className={"flex items-center gap-3"}>
<span className={"px-3 py-1.5 rounded-lg bg-primary text-on-primary font-title-md text-title-md tracking-tight"}>28A</span>
<div>
<div className={"font-title-md text-title-md text-on-surface"}>Tunis Marine ↔ La Marsa Plage</div>
<div className={"font-body-md text-body-md text-on-surface-variant mt-0.5"}>Coastal Corridor • 18 stops</div>
</div>
</div>
</div>
<div className={"flex items-center justify-between mt-4 pt-3 border-t border-outline-variant/40"}>
<span className={"inline-flex items-center gap-1.5 font-label-sm text-label-sm text-on-surface-variant"}>
<span className={"material-symbols-outlined text-[16px] text-primary"}>schedule</span>{"\n              Every 10 min\n            "}</span>
<span className={"inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-primary-fixed text-on-primary-fixed-variant font-label-sm text-label-sm"}>
<span className={"w-1.5 h-1.5 rounded-full bg-primary"}></span>{"\n              On Time\n            "}</span>
</div>
</button>
<button className={"line-card w-full text-left bg-surface-container-lowest rounded-xl p-4 ambient-shadow border-2 border-transparent hover:border-outline-variant transition-all duration-200"} data-corridor={"South"} data-line={"20"} type={"button"}>
<div className={"flex items-start justify-between gap-3"}>
<div className={"flex items-center gap-3"}>
<span className={"px-3 py-1.5 rounded-lg bg-secondary text-on-secondary font-title-md text-title-md tracking-tight"}>20</span>
<div>
<div className={"font-title-md text-title-md text-on-surface"}>Place Barcelone ↔ Ben Arous</div>
<div className={"font-body-md text-body-md text-on-surface-variant mt-0.5"}>South Corridor • 14 stops</div>
</div>
</div>
</div>
<div className={"flex items-center justify-between mt-4 pt-3 border-t border-outline-variant/40"}>
<span className={"inline-flex items-center gap-1.5 font-label-sm text-label-sm text-on-surface-variant"}>
<span className={"material-symbols-outlined text-[16px] text-primary"}>schedule</span>{"\n              Every 12 min\n            "}</span>
<span className={"inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-tertiary-fixed text-on-tertiary-fixed-variant font-label-sm text-label-sm"}>
<span className={"w-1.5 h-1.5 rounded-full bg-on-tertiary-container"}></span>{"\n              +4m Delay\n            "}</span>
</div>
</button>
<button className={"line-card w-full text-left bg-surface-container-lowest rounded-xl p-4 ambient-shadow border-2 border-transparent hover:border-outline-variant transition-all duration-200"} data-corridor={"North"} data-line={"15"} type={"button"}>
<div className={"flex items-start justify-between gap-3"}>
<div className={"flex items-center gap-3"}>
<span className={"px-3 py-1.5 rounded-lg bg-primary-container text-on-primary font-title-md text-title-md tracking-tight"}>15</span>
<div>
<div className={"font-title-md text-title-md text-on-surface"}>Tunis Marine ↔ Ariana Centre</div>
<div className={"font-body-md text-body-md text-on-surface-variant mt-0.5"}>North Corridor • 16 stops</div>
</div>
</div>
</div>
<div className={"flex items-center justify-between mt-4 pt-3 border-t border-outline-variant/40"}>
<span className={"inline-flex items-center gap-1.5 font-label-sm text-label-sm text-on-surface-variant"}>
<span className={"material-symbols-outlined text-[16px] text-primary"}>schedule</span>{"\n              Every 15 min\n            "}</span>
<span className={"inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-primary-fixed text-on-primary-fixed-variant font-label-sm text-label-sm"}>
<span className={"w-1.5 h-1.5 rounded-full bg-primary"}></span>{"\n              On Time\n            "}</span>
</div>
</button>
<button className={"line-card w-full text-left bg-surface-container-lowest rounded-xl p-4 ambient-shadow border-2 border-transparent hover:border-outline-variant transition-all duration-200"} data-corridor={"West"} data-line={"32B"} type={"button"}>
<div className={"flex items-start justify-between gap-3"}>
<div className={"flex items-center gap-3"}>
<span className={"px-3 py-1.5 rounded-lg bg-primary-container text-on-primary font-title-md text-title-md tracking-tight"}>32B</span>
<div>
<div className={"font-title-md text-title-md text-on-surface"}>Bab Saadoun ↔ Campus Manouba</div>
<div className={"font-body-md text-body-md text-on-surface-variant mt-0.5"}>West Corridor • 15 stops</div>
</div>
</div>
</div>
<div className={"flex items-center justify-between mt-4 pt-3 border-t border-outline-variant/40"}>
<span className={"inline-flex items-center gap-1.5 font-label-sm text-label-sm text-on-surface-variant"}>
<span className={"material-symbols-outlined text-[16px] text-primary"}>schedule</span>{"\n              Every 18 min\n            "}</span>
<span className={"inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-primary-fixed text-on-primary-fixed-variant font-label-sm text-label-sm"}>
<span className={"w-1.5 h-1.5 rounded-full bg-primary"}></span>{"\n              On Time\n            "}</span>
</div>
</button>
<button className={"line-card w-full text-left bg-surface-container-lowest rounded-xl p-4 ambient-shadow border-2 border-transparent hover:border-outline-variant transition-all duration-200"} data-corridor={"Express"} data-line={"47"} type={"button"}>
<div className={"flex items-start justify-between gap-3"}>
<div className={"flex items-center gap-3"}>
<span className={"px-3 py-1.5 rounded-lg bg-primary-container text-on-primary font-title-md text-title-md tracking-tight"}>47</span>
<div>
<div className={"font-title-md text-title-md text-on-surface"}>Carthage Byrsa ↔ Lac 2</div>
<div className={"font-body-md text-body-md text-on-surface-variant mt-0.5"}>Express Corridor • 9 stops</div>
</div>
</div>
</div>
<div className={"flex items-center justify-between mt-4 pt-3 border-t border-outline-variant/40"}>
<span className={"inline-flex items-center gap-1.5 font-label-sm text-label-sm text-on-surface-variant"}>
<span className={"material-symbols-outlined text-[16px] text-primary"}>schedule</span>{"\n              Every 20 min\n            "}</span>
<span className={"inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-primary-fixed text-on-primary-fixed-variant font-label-sm text-label-sm"}>
<span className={"w-1.5 h-1.5 rounded-full bg-primary"}></span>{"\n              On Time\n            "}</span>
</div>
</button>
</div>
<div className={"lg:col-span-8 bg-surface-container-lowest rounded-xl p-6 lg:p-8 ambient-shadow space-y-8"}>
<div className={"flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-outline-variant/50"}>
<div className={"space-y-2"}>
<div className={"flex flex-wrap items-center gap-2.5"}>
<span className={"px-3.5 py-1 rounded-lg bg-primary text-on-primary font-title-lg text-title-lg"}>Line 28A</span>
<span className={"inline-flex items-center gap-1 px-3 py-1 rounded-full bg-primary-fixed text-on-primary-fixed-variant font-label-sm text-label-sm"}>
<span className={"material-symbols-outlined text-[15px]"}>accessible</span>{"\n                Wheelchair Accessible\n              "}</span>
<span className={"inline-flex items-center gap-1 px-3 py-1 rounded-full bg-surface-container text-on-surface-variant font-label-sm text-label-sm"}>
<span className={"material-symbols-outlined text-[15px]"}>ac_unit</span>{"\n                Air Conditioned\n              "}</span>
</div>
<h2 className={"font-headline-md text-headline-md text-on-surface"}>{"\n              Tunis Marine Hub ↔ La Marsa Plage\n            "}</h2>
<p className={"font-body-md text-body-md text-on-surface-variant"}>{"\n              Coastal Express • Total journey ~38 min • Operated by TRANSTU\n            "}</p>
</div>
<button className={"inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-surface-container-low hover:bg-surface-container text-primary font-label-lg text-label-lg transition-colors duration-200 shrink-0"} type={"button"}>
<span className={"material-symbols-outlined text-[20px]"}>download</span>{"\n            Download PDF Timetable\n          "}</button>
</div>
<div className={"space-y-4"}>
<div className={"flex items-center justify-between"}>
<h3 className={"font-title-md text-title-md text-on-surface"}>Route Corridor & Travel Times</h3>
<span className={"font-label-sm text-label-sm text-on-surface-variant"}>6 Key Timing Points</span>
</div>
<div className={"bg-surface-container-low rounded-xl p-5 overflow-x-auto"}>
<div className={"min-w-[640px] flex items-start justify-between relative"}>
<div className={"absolute top-3.5 left-6 right-6 h-0.5 bg-primary/30 z-0"}></div>
<div className={"relative z-10 flex flex-col items-center text-center w-28"}>
<div className={"w-7 h-7 rounded-full bg-primary text-on-primary flex items-center justify-center shadow-sm"}>
<span className={"w-2.5 h-2.5 rounded-full bg-on-primary"}></span>
</div>
<span className={"font-label-lg text-label-lg text-on-surface mt-2.5 leading-tight"}>Tunis Marine Hub</span>
<span className={"font-label-sm text-label-sm text-primary mt-1"}>0 min</span>
</div>
<div className={"relative z-10 flex flex-col items-center text-center w-28"}>
<div className={"w-7 h-7 rounded-full bg-surface-container-lowest border-2 border-primary flex items-center justify-center"}>
<span className={"w-2 h-2 rounded-full bg-primary"}></span>
</div>
<span className={"font-label-lg text-label-lg text-on-surface mt-2.5 leading-tight"}>La Goulette Casino</span>
<span className={"font-label-sm text-label-sm text-on-surface-variant mt-1"}>+12 min</span>
</div>
<div className={"relative z-10 flex flex-col items-center text-center w-28"}>
<div className={"w-7 h-7 rounded-full bg-surface-container-lowest border-2 border-primary flex items-center justify-center"}>
<span className={"w-2 h-2 rounded-full bg-primary"}></span>
</div>
<span className={"font-label-lg text-label-lg text-on-surface mt-2.5 leading-tight"}>Le Kram</span>
<span className={"font-label-sm text-label-sm text-on-surface-variant mt-1"}>+18 min</span>
</div>
<div className={"relative z-10 flex flex-col items-center text-center w-28"}>
<div className={"w-7 h-7 rounded-full bg-surface-container-lowest border-2 border-primary flex items-center justify-center"}>
<span className={"w-2 h-2 rounded-full bg-primary"}></span>
</div>
<span className={"font-label-lg text-label-lg text-on-surface mt-2.5 leading-tight"}>Carthage Byrsa</span>
<span className={"font-label-sm text-label-sm text-on-surface-variant mt-1"}>+25 min</span>
</div>
<div className={"relative z-10 flex flex-col items-center text-center w-28"}>
<div className={"w-7 h-7 rounded-full bg-surface-container-lowest border-2 border-primary flex items-center justify-center"}>
<span className={"w-2 h-2 rounded-full bg-primary"}></span>
</div>
<span className={"font-label-lg text-label-lg text-on-surface mt-2.5 leading-tight"}>Sidi Bou Saïd Gare</span>
<span className={"font-label-sm text-label-sm text-on-surface-variant mt-1"}>+31 min</span>
</div>
<div className={"relative z-10 flex flex-col items-center text-center w-28"}>
<div className={"w-7 h-7 rounded-full bg-primary text-on-primary flex items-center justify-center shadow-sm"}>
<span className={"material-symbols-outlined text-[16px]"}>flag</span>
</div>
<span className={"font-label-lg text-label-lg text-on-surface mt-2.5 leading-tight"}>La Marsa Plage</span>
<span className={"font-label-sm text-label-sm text-primary mt-1"}>+38 min</span>
</div>
</div>
</div>
</div>
<div className={"space-y-5"}>
<div className={"flex flex-col sm:flex-row sm:items-center justify-between gap-4"}>
<h3 className={"font-title-md text-title-md text-on-surface"}>Scheduled Departures</h3>
<div className={"inline-flex bg-surface-container-low rounded-lg p-1 gap-1"} role={"tablist"}>
<button aria-selected={"true"} className={"timetable-tab px-3.5 py-1.5 rounded-lg bg-surface-container-lowest text-primary font-label-lg text-label-lg shadow-sm transition-all"} data-tab={"weekday"} role={"tab"} type={"button"}>{"\n                Weekday\n              "}</button>
<button aria-selected={"false"} className={"timetable-tab px-3.5 py-1.5 rounded-lg text-on-surface-variant hover:text-on-surface font-label-lg text-label-lg transition-all"} data-tab={"saturday"} role={"tab"} type={"button"}>{"\n                Saturday\n              "}</button>
<button aria-selected={"false"} className={"timetable-tab px-3.5 py-1.5 rounded-lg text-on-surface-variant hover:text-on-surface font-label-lg text-label-lg transition-all"} data-tab={"sunday"} role={"tab"} type={"button"}>{"\n                Sunday & Holidays\n              "}</button>
</div>
</div>
<div className={"grid grid-cols-1 sm:grid-cols-3 gap-4"}>
<div className={"bg-surface-container-low rounded-xl p-4"}>
<div className={"font-label-sm text-label-sm text-on-surface-variant"}>First Bus</div>
<div className={"font-title-lg text-title-lg text-on-surface mt-1"} id={"firstBusTime"}>05:30</div>
</div>
<div className={"bg-surface-container-low rounded-xl p-4"}>
<div className={"font-label-sm text-label-sm text-on-surface-variant"}>Peak Frequency</div>
<div className={"font-title-lg text-title-lg text-primary mt-1"} id={"peakFrequency"}>Every 10 min</div>
</div>
<div className={"bg-surface-container-low rounded-xl p-4"}>
<div className={"font-label-sm text-label-sm text-on-surface-variant"}>Last Bus</div>
<div className={"font-title-lg text-title-lg text-on-surface mt-1"} id={"lastBusTime"}>23:30</div>
</div>
</div>
<div className={"overflow-hidden rounded-xl border border-outline-variant/50"}>
<table className={"w-full text-left border-collapse"}>
<thead>
<tr className={"bg-surface-container-low border-b border-outline-variant/50"}>
<th className={"py-3 px-4 font-label-sm text-label-sm text-on-surface-variant"}>Departure</th>
<th className={"py-3 px-4 font-label-sm text-label-sm text-on-surface-variant"}>Origin Platform</th>
<th className={"py-3 px-4 font-label-sm text-label-sm text-on-surface-variant"}>Destination</th>
<th className={"py-3 px-4 font-label-sm text-label-sm text-on-surface-variant text-right"}>Status</th>
</tr>
</thead>
<tbody className={"divide-y divide-outline-variant/40 bg-surface-container-lowest"}>
<tr className={"hover:bg-surface-container-low/60 transition-colors"}>
<td className={"py-3.5 px-4 font-title-md text-title-md text-on-surface"}>08:10</td>
<td className={"py-3.5 px-4 font-body-md text-body-md text-on-surface-variant"}>Tunis Marine • Bay 2</td>
<td className={"py-3.5 px-4 font-body-md text-body-md text-on-surface"}>La Marsa Plage</td>
<td className={"py-3.5 px-4 text-right"}>
<span className={"inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-secondary-fixed text-on-secondary-fixed-variant font-label-sm text-label-sm"}>{"\n                      Boarding Now\n                    "}</span>
</td>
</tr>
<tr className={"hover:bg-surface-container-low/60 transition-colors"}>
<td className={"py-3.5 px-4 font-title-md text-title-md text-on-surface"}>08:20</td>
<td className={"py-3.5 px-4 font-body-md text-body-md text-on-surface-variant"}>Tunis Marine • Bay 2</td>
<td className={"py-3.5 px-4 font-body-md text-body-md text-on-surface"}>La Marsa Plage</td>
<td className={"py-3.5 px-4 text-right"}>
<span className={"inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-primary-fixed text-on-primary-fixed-variant font-label-sm text-label-sm"}>{"\n                      On Time\n                    "}</span>
</td>
</tr>
<tr className={"hover:bg-surface-container-low/60 transition-colors"}>
<td className={"py-3.5 px-4 font-title-md text-title-md text-on-surface"}>08:30</td>
<td className={"py-3.5 px-4 font-body-md text-body-md text-on-surface-variant"}>Tunis Marine • Bay 2</td>
<td className={"py-3.5 px-4 font-body-md text-body-md text-on-surface"}>La Marsa Plage</td>
<td className={"py-3.5 px-4 text-right"}>
<span className={"inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-primary-fixed text-on-primary-fixed-variant font-label-sm text-label-sm"}>{"\n                      On Time\n                    "}</span>
</td>
</tr>
<tr className={"hover:bg-surface-container-low/60 transition-colors"}>
<td className={"py-3.5 px-4 font-title-md text-title-md text-on-surface"}>08:40</td>
<td className={"py-3.5 px-4 font-body-md text-body-md text-on-surface-variant"}>Tunis Marine • Bay 2</td>
<td className={"py-3.5 px-4 font-body-md text-body-md text-on-surface"}>La Marsa Plage</td>
<td className={"py-3.5 px-4 text-right"}>
<span className={"inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-surface-container text-on-surface-variant font-label-sm text-label-sm"}>{"\n                      Scheduled\n                    "}</span>
</td>
</tr>
</tbody>
</table>
</div>
</div>
</div>
</section>
</main>
<footer className={"w-full bg-surface-container-low dark:bg-inverse-surface mt-12"}>
<div className={"flex flex-col md:flex-row justify-between items-center w-full max-w-7xl mx-auto px-6 py-8 gap-4"}>
<div className={"flex flex-col sm:flex-row items-center gap-4"}>
<span className={"text-title-lg font-title-lg text-primary dark:text-inverse-primary"}>Smart TUN_MOVE</span>
<span className={"text-body-md font-body-md text-on-surface-variant dark:text-surface-variant"}>© 2025 Smart TUN_MOVE. All rights reserved.</span>
</div>
<div className={"flex flex-wrap items-center justify-center gap-6"}>
<a className={"text-label-sm font-label-sm text-on-surface-variant dark:text-surface-variant hover:text-primary dark:hover:text-inverse-primary transition-colors duration-200"} href={"#"}>Privacy Policy</a>
<a className={"text-label-sm font-label-sm text-on-surface-variant dark:text-surface-variant hover:text-primary dark:hover:text-inverse-primary transition-colors duration-200"} href={"#"}>Terms of Service</a>
<a className={"text-label-sm font-label-sm text-on-surface-variant dark:text-surface-variant hover:text-primary dark:hover:text-inverse-primary transition-colors duration-200"} href={"#"}>Accessibility</a>
<a className={"text-label-sm font-label-sm text-on-surface-variant dark:text-surface-variant hover:text-primary dark:hover:text-inverse-primary transition-colors duration-200"} href={"#"}>Support</a>
<span className={"text-label-sm font-label-sm text-on-surface-variant"}>Tunisian Transit Authority • +216 71 000 000</span>
</div>
</div>
</footer>

    </div>
  );
}
