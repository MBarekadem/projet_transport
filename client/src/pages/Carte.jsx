import { Link } from 'react-router-dom';
import useLegacy from '../useLegacy';
import logo from '../assets/logo.png'
const script = "(function(){const input=document.getElementById('stop-search-input');const dropdown=document.getElementById('stop-autocomplete-dropdown');const clearBtn=document.getElementById('search-clear-btn');const list=document.getElementById('stop-suggestions-list');const countBadge=document.getElementById('results-count-badge');if(!input||!dropdown||!list)return;const items=Array.from(list.querySelectorAll('.stop-item'));function showDropdown(){dropdown.classList.remove('hidden');}function hideDropdown(){dropdown.classList.add('hidden');}input.addEventListener('focus',function(){showDropdown();filterList();});input.addEventListener('input',function(){filterList();if(input.value.trim().length>0){clearBtn.classList.remove('hidden');}else{clearBtn.classList.add('hidden');}showDropdown();});clearBtn.addEventListener('click',function(){input.value='';clearBtn.classList.add('hidden');filterList();input.focus();});function filterList(){const q=input.value.toLowerCase().trim();let visible=0;items.forEach(function(item){const name=item.querySelector('.stop-name')?.textContent?.toLowerCase()||'';const meta=item.querySelector('.stop-meta')?.textContent?.toLowerCase()||'';if(!q||name.includes(q)||meta.includes(q)){item.style.display='flex';visible++;}else{item.style.display='none';}});if(countBadge){countBadge.textContent=visible+' stations found';}}items.forEach(function(item){item.addEventListener('click',function(){const name=item.querySelector('.stop-name')?.textContent||'';input.value=name;clearBtn.classList.remove('hidden');hideDropdown();const busMarker=document.getElementById('bus-marker-primary');if(busMarker){busMarker.classList.add('ring-4','ring-secondary-container');setTimeout(function(){busMarker.classList.remove('ring-4','ring-secondary-container');},2000);}});});document.addEventListener('click',function(e){const container=document.getElementById('stop-search-container');if(container&&!container.contains(e.target)){hideDropdown();}});document.addEventListener('keydown',function(e){if(e.key==='Escape'){hideDropdown();input.blur();}});})();";

export default function Carte() {
  useLegacy(script);
  return (
    <div className={"bg-surface font-body-md text-body-md text-on-surface min-h-screen"}>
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


<div className={"w-full bg-surface-container-low/70 backdrop-blur-md px-margin py-space-sm"}>
<div className={"max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-space-sm text-on-surface-variant"}>
<div className={"flex items-center gap-space-sm"}>
<span className={"relative flex h-2.5 w-2.5"}>
<span className={"animate-ping absolute inline-flex h-full w-full rounded-full bg-secondary opacity-75"}></span>
<span className={"relative inline-flex rounded-full h-2.5 w-2.5 bg-secondary"}></span>
</span>
<span className={"font-label-sm text-label-sm font-semibold tracking-wide text-on-surface"}>REAL-TIME GPS TELEMETRY</span>
<span className={"text-outline-variant"}>•</span>
<span className={"font-label-sm text-label-sm text-on-surface-variant"}>98.4% Satellite Lock (342 Active Buses)</span>
<span className={"text-outline-variant"}>•</span>
<span className={"font-label-sm text-label-sm text-primary font-medium flex items-center gap-1"}>
<span className={"material-symbols-outlined text-[14px]"}>sync</span>{"\n          Syncing (3s ago)\n        "}</span>
</div>
<div className={"flex items-center gap-space-md"}>
<div className={"flex items-center gap-1.5 font-label-sm text-label-sm"}>
<span className={"material-symbols-outlined text-[16px] text-primary"}>cloud_done</span>
<span>Tunis Urban Transit NOC (Montplaisir)</span>
</div>
<div className={"hidden sm:flex items-center gap-1 bg-surface px-2.5 py-0.5 rounded-full text-secondary font-label-sm text-label-sm font-semibold"}>
<span className={"material-symbols-outlined text-[14px]"}>bolt</span>
<span>Low Latency RT-Feed</span>
</div>
</div>
</div>
</div>
<div className={"w-full bg-surface shadow-sm sticky top-20 z-40"}>
<div className={"max-w-7xl mx-auto px-margin py-space-sm flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-space-md"}>
<div className={"relative flex items-center gap-space-sm flex-1 max-w-xl"} id={"stop-search-container"}><div className={"relative w-full"}><span className={"material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-primary text-[20px] pointer-events-none transition-colors"} id={"search-icon-indicator"}>search</span><input autoComplete={"off"} className={"w-full pl-10 pr-9 py-2 bg-surface-container-low rounded-xl text-on-surface font-body-md text-body-md placeholder:text-outline focus:outline-none focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary focus:shadow-md transition-all"} id={"stop-search-input"} placeholder={"Search stop, station, or landmark in Tunis (e.g. Tunis Marine, Place Barcelone, La Marsa)..."} type={"text"} /><button className={"hidden absolute right-2.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-surface-container-high hover:bg-surface-variant flex items-center justify-center text-on-surface-variant transition-all"} id={"search-clear-btn"} title={"Clear search"}><span className={"material-symbols-outlined text-[14px]"}>close</span></button><div className={"hidden absolute top-full left-0 right-0 mt-1.5 bg-surface-container-lowest/95 backdrop-blur-xl rounded-2xl shadow-xl border-0 overflow-hidden z-50 divide-y divide-surface-container-high"} id={"stop-autocomplete-dropdown"}><div className={"p-2.5 bg-surface-container-low/70 flex items-center justify-between text-on-surface-variant"}><span className={"font-label-sm text-[11px] font-semibold uppercase tracking-wider text-primary flex items-center gap-1"}><span className={"material-symbols-outlined text-[14px]"}>near_me</span>Tunis Transit Hubs & Stops</span><span className={"font-label-sm text-[10px] text-outline"} id={"results-count-badge"}>8 stations available</span></div><div className={"max-h-72 overflow-y-auto divide-y divide-surface-container-low/50"} id={"stop-suggestions-list"}><div className={"stop-item p-3 hover:bg-surface-container-low cursor-pointer transition-colors flex items-center justify-between gap-3 group"} data-coords={"33,54"} data-lines={"28A, TGM, 32B"} data-stop={"Tunis Marine"}><div className={"flex items-start gap-2.5"}><div className={"w-8 h-8 rounded-xl bg-primary/10 text-primary flex items-center justify-center mt-0.5 group-hover:bg-primary group-hover:text-on-primary transition-colors"}><span className={"material-symbols-outlined text-[18px]"}>directions_bus</span></div><div><div className={"flex items-center gap-1.5"}><span className={"font-title-md text-body-md font-semibold text-on-surface stop-name"}>Tunis Marine</span><span className={"bg-primary text-on-primary font-label-sm text-[10px] px-1.5 py-0.2 rounded font-medium"}>Hub</span><span className={"font-label-sm text-[11px] text-emerald-700 bg-emerald-50 px-1 rounded"}>Live</span></div><p className={"font-body-md text-[12px] text-on-surface-variant mt-0.5 stop-meta"}>Lines 28A, TGM, 32B • Connecting to Goulette, Carthage & La Marsa</p></div></div><div className={"text-right whitespace-nowrap"}><span className={"font-label-sm text-[11px] font-semibold text-primary block"}>Center Port</span><span className={"font-label-sm text-[10px] text-outline"}>0 min ETA</span></div></div><div className={"stop-item p-3 hover:bg-surface-container-low cursor-pointer transition-colors flex items-center justify-between gap-3 group"} data-coords={"31,58"} data-lines={"20, 15, SNCFT"} data-stop={"Place Barcelone"}><div className={"flex items-start gap-2.5"}><div className={"w-8 h-8 rounded-xl bg-secondary/10 text-secondary flex items-center justify-center mt-0.5 group-hover:bg-secondary group-hover:text-on-secondary transition-colors"}><span className={"material-symbols-outlined text-[18px]"}>hub</span></div><div><div className={"flex items-center gap-1.5"}><span className={"font-title-md text-body-md font-semibold text-on-surface stop-name"}>Place Barcelone</span><span className={"bg-secondary text-on-secondary font-label-sm text-[10px] px-1.5 py-0.2 rounded font-medium"}>Interchange</span></div><p className={"font-body-md text-[12px] text-on-surface-variant mt-0.5 stop-meta"}>Lines 20, 15, Metro, SNCFT • Ben Arous & South Suburbs</p></div></div><div className={"text-right whitespace-nowrap"}><span className={"font-label-sm text-[11px] font-semibold text-secondary block"}>Central Rail</span><span className={"font-label-sm text-[10px] text-outline"}>Transfer Dock</span></div></div><div className={"stop-item p-3 hover:bg-surface-container-low cursor-pointer transition-colors flex items-center justify-between gap-3 group"} data-coords={"45,41"} data-lines={"15, 32B"} data-stop={"Bab Saadoun"}><div className={"flex items-start gap-2.5"}><div className={"w-8 h-8 rounded-xl bg-surface-tint/10 text-surface-tint flex items-center justify-center mt-0.5 group-hover:bg-surface-tint group-hover:text-on-primary transition-colors"}><span className={"material-symbols-outlined text-[18px]"}>alt_route</span></div><div><div className={"flex items-center gap-1.5"}><span className={"font-title-md text-body-md font-semibold text-on-surface stop-name"}>Bab Saadoun</span><span className={"bg-surface-container-high text-on-surface-variant font-label-sm text-[10px] px-1.5 py-0.2 rounded font-medium"}>North Gate</span></div><p className={"font-body-md text-[12px] text-on-surface-variant mt-0.5 stop-meta"}>Lines 15, 32B • Bardo, Belvedere & Ariana Corridors</p></div></div><div className={"text-right whitespace-nowrap"}><span className={"font-label-sm text-[11px] font-semibold text-on-surface block"}>North Node</span><span className={"font-label-sm text-[10px] text-outline"}>3 min avg</span></div></div><div className={"stop-item p-3 hover:bg-surface-container-low cursor-pointer transition-colors flex items-center justify-between gap-3 group"} data-coords={"70,34"} data-lines={"28A"} data-stop={"Carthage Byrsa"}><div className={"flex items-start gap-2.5"}><div className={"w-8 h-8 rounded-xl bg-primary/10 text-primary flex items-center justify-center mt-0.5 group-hover:bg-primary group-hover:text-on-primary transition-colors"}><span className={"material-symbols-outlined text-[18px]"}>temple_buddhist</span></div><div><div className={"flex items-center gap-1.5"}><span className={"font-title-md text-body-md font-semibold text-on-surface stop-name"}>Carthage Byrsa</span><span className={"bg-primary-fixed text-on-primary-fixed font-label-sm text-[10px] px-1.5 py-0.2 rounded font-medium"}>Landmark</span><span className={"font-label-sm text-[11px] text-secondary font-bold"}>Next Stop</span></div><p className={"font-body-md text-[12px] text-on-surface-variant mt-0.5 stop-meta"}>Line 28A Coastal • Archaeological Park & Museum</p></div></div><div className={"text-right whitespace-nowrap"}><span className={"font-label-sm text-[11px] font-bold text-secondary block"}>ETA 4 min</span><span className={"font-label-sm text-[10px] text-outline"}>Bus #TN-104</span></div></div><div className={"stop-item p-3 hover:bg-surface-container-low cursor-pointer transition-colors flex items-center justify-between gap-3 group"} data-coords={"59,53"} data-lines={"28A"} data-stop={"La Goulette Casino"}><div className={"flex items-start gap-2.5"}><div className={"w-8 h-8 rounded-xl bg-primary/10 text-primary flex items-center justify-center mt-0.5 group-hover:bg-primary group-hover:text-on-primary transition-colors"}><span className={"material-symbols-outlined text-[18px]"}>sailing</span></div><div><div className={"flex items-center gap-1.5"}><span className={"font-title-md text-body-md font-semibold text-on-surface stop-name"}>La Goulette Casino</span><span className={"bg-surface-container-high text-on-surface-variant font-label-sm text-[10px] px-1.5 py-0.2 rounded font-medium"}>Station</span></div><p className={"font-body-md text-[12px] text-on-surface-variant mt-0.5 stop-meta"}>Line 28A Coastal • Port & Coastal Corniche</p></div></div><div className={"text-right whitespace-nowrap"}><span className={"font-label-sm text-[11px] font-semibold text-on-surface block"}>Departed</span><span className={"font-label-sm text-[10px] text-outline"}>14:27</span></div></div><div className={"stop-item p-3 hover:bg-surface-container-low cursor-pointer transition-colors flex items-center justify-between gap-3 group"} data-coords={"33,12"} data-lines={"15"} data-stop={"Ariana Centre"}><div className={"flex items-start gap-2.5"}><div className={"w-8 h-8 rounded-xl bg-surface-tint/10 text-surface-tint flex items-center justify-center mt-0.5 group-hover:bg-surface-tint group-hover:text-on-primary transition-colors"}><span className={"material-symbols-outlined text-[18px]"}>store</span></div><div><div className={"flex items-center gap-1.5"}><span className={"font-title-md text-body-md font-semibold text-on-surface stop-name"}>Ariana Centre</span><span className={"bg-surface-container-high text-on-surface-variant font-label-sm text-[10px] px-1.5 py-0.2 rounded font-medium"}>District Hub</span></div><p className={"font-body-md text-[12px] text-on-surface-variant mt-0.5 stop-meta"}>Line 15 North • Technopole & Ariana University</p></div></div><div className={"text-right whitespace-nowrap"}><span className={"font-label-sm text-[11px] font-semibold text-primary block"}>Northern Hub</span><span className={"font-label-sm text-[10px] text-outline"}>8 min freq</span></div></div><div className={"stop-item p-3 hover:bg-surface-container-low cursor-pointer transition-colors flex items-center justify-between gap-3 group"} data-coords={"5,53"} data-lines={"32B"} data-stop={"Campus Manouba"}><div className={"flex items-start gap-2.5"}><div className={"w-8 h-8 rounded-xl bg-tertiary/10 text-tertiary flex items-center justify-center mt-0.5 group-hover:bg-tertiary group-hover:text-on-tertiary transition-colors"}><span className={"material-symbols-outlined text-[18px]"}>school</span></div><div><div className={"flex items-center gap-1.5"}><span className={"font-title-md text-body-md font-semibold text-on-surface stop-name"}>Campus Manouba</span><span className={"bg-surface-container-high text-on-surface-variant font-label-sm text-[10px] px-1.5 py-0.2 rounded font-medium"}>Campus</span></div><p className={"font-body-md text-[12px] text-on-surface-variant mt-0.5 stop-meta"}>Line 32B West • Manouba University Faculties</p></div></div><div className={"text-right whitespace-nowrap"}><span className={"font-label-sm text-[11px] font-semibold text-on-surface block"}>West End</span><span className={"font-label-sm text-[10px] text-outline"}>12 min freq</span></div></div><div className={"stop-item p-3 hover:bg-surface-container-low cursor-pointer transition-colors flex items-center justify-between gap-3 group"} data-coords={"83,17"} data-lines={"28A"} data-stop={"Sidi Bou Saïd Gare"}><div className={"flex items-start gap-2.5"}><div className={"w-8 h-8 rounded-xl bg-primary/10 text-primary flex items-center justify-center mt-0.5 group-hover:bg-primary group-hover:text-on-primary transition-colors"}><span className={"material-symbols-outlined text-[18px]"}>beach_access</span></div><div><div className={"flex items-center gap-1.5"}><span className={"font-title-md text-body-md font-semibold text-on-surface stop-name"}>Sidi Bou Saïd Gare</span><span className={"bg-primary-fixed text-on-primary-fixed font-label-sm text-[10px] px-1.5 py-0.2 rounded font-medium"}>Village</span></div><p className={"font-body-md text-[12px] text-on-surface-variant mt-0.5 stop-meta"}>Line 28A Coastal • Blue & White Village, Marina</p></div></div><div className={"text-right whitespace-nowrap"}><span className={"font-label-sm text-[11px] font-semibold text-primary block"}>ETA 14:46</span><span className={"font-label-sm text-[10px] text-outline"}>Next +1</span></div></div></div><div className={"p-2.5 bg-surface-container-low/40 flex items-center justify-between font-label-sm text-[11px] text-on-surface-variant"}><span className={"flex items-center gap-1"}><kbd className={"bg-surface-container-high px-1 rounded text-[10px]"}>ESC</kbd>{" to dismiss"}</span><span className={"text-primary font-medium flex items-center gap-1"}><span className={"w-1.5 h-1.5 rounded-full bg-emerald-500"}></span>Transtu Network GPS Active</span></div></div></div><button className={"flex items-center gap-1 px-3 py-2 bg-surface-container-high rounded-xl text-on-surface hover:bg-surface-variant transition-colors font-label-sm text-label-sm"} title={"Filter Settings"}><span className={"material-symbols-outlined text-[18px]"}>tune</span><span className={"hidden sm:inline"}>Filters</span></button></div>
<div className={"flex items-center gap-space-xs overflow-x-auto pb-1 lg:pb-0 scrollbar-none"}>
<button className={"px-3.5 py-1.5 rounded-full bg-primary text-on-primary font-label-sm text-label-sm whitespace-nowrap shadow-sm hover:opacity-95 transition-all flex items-center gap-1.5"}>
<span>All Lines</span>
<span className={"bg-primary-container text-on-primary-container px-1.5 py-0.2 rounded-full text-[10px]"}>342</span>
</button>
<button className={"px-3.5 py-1.5 rounded-full bg-surface-container-high text-on-surface hover:bg-surface-variant font-label-sm text-label-sm whitespace-nowrap transition-colors flex items-center gap-1.5"}>
<span className={"w-2.5 h-2.5 rounded-full bg-primary"}></span>
<span>Line 28A (Coastal)</span>
</button>
<button className={"px-3.5 py-1.5 rounded-full bg-surface-container-high text-on-surface hover:bg-surface-variant font-label-sm text-label-sm whitespace-nowrap transition-colors flex items-center gap-1.5"}>
<span className={"w-2.5 h-2.5 rounded-full bg-secondary"}></span>
<span>Line 20 (Ben Arous)</span>
</button>
<button className={"px-3.5 py-1.5 rounded-full bg-surface-container-high text-on-surface hover:bg-surface-variant font-label-sm text-label-sm whitespace-nowrap transition-colors flex items-center gap-1.5"}>
<span className={"w-2.5 h-2.5 rounded-full bg-surface-tint"}></span>
<span>Line 15 (Ariana)</span>
</button>
<button className={"px-3.5 py-1.5 rounded-full bg-surface-container-high text-on-surface hover:bg-surface-variant font-label-sm text-label-sm whitespace-nowrap transition-colors flex items-center gap-1.5"}>
<span className={"w-2.5 h-2.5 rounded-full bg-tertiary"}></span>
<span>Line 32B (Manouba)</span>
</button>
</div>
<div className={"hidden xl:flex items-center gap-1 bg-surface-container-low p-1 rounded-xl"}>
<button className={"px-3 py-1 bg-surface-container-lowest text-on-surface rounded-lg shadow-sm font-label-sm text-label-sm font-medium"}>Standard</button>
<button className={"px-3 py-1 text-on-surface-variant hover:text-on-surface rounded-lg font-label-sm text-label-sm transition-colors"}>Corridor Flow</button>
<button className={"px-3 py-1 text-on-surface-variant hover:text-on-surface rounded-lg font-label-sm text-label-sm transition-colors"}>Satellite Hybrid</button>
</div>
</div>
</div>
<div className={"relative w-full h-[760px] bg-[#EBECE7] overflow-hidden select-none"}>
<div className={"absolute inset-0 w-full h-full pointer-events-none"}>
<svg className={"w-full h-full"} fill={"none"} preserveAspectRatio={"xMidYMid slice"} viewBox={"0 0 1600 900"} xmlns={"http://www.w3.org/2000/svg"}>
<defs>
<linearGradient id={"gulfGradient"} x1={"0%"} x2={"100%"} y1={"0%"} y2={"100%"}>
<stop offset={"0%"} stopColor={"#CDE3DE"} stopOpacity={"0.85"}></stop>
<stop offset={"100%"} stopColor={"#BAD5CE"} stopOpacity={"0.95"}></stop>
</linearGradient>
<linearGradient id={"lakeGradient"} x1={"0%"} x2={"100%"} y1={"0%"} y2={"50%"}>
<stop offset={"0%"} stopColor={"#D6EBE6"}></stop>
<stop offset={"100%"} stopColor={"#C2DFD8"}></stop>
</linearGradient>
<filter height={"120%"} id={"softGaze"} width={"120%"} x={"-10%"} y={"-10%"}>
<feDropShadow dx={"0"} dy={"4"} floodColor={"#171D1A"} floodOpacity={"0.08"} stddeviation={"6"}></feDropShadow>
</filter>
</defs>
<rect fill={"#F4F2EA"} height={"900"} width={"1600"}></rect>
<ellipse cx={"480"} cy={"270"} fill={"#E8E8DC"} opacity={"0.6"} rx={"140"} ry={"90"}></ellipse>
<ellipse cx={"1220"} cy={"240"} fill={"#E8E8DC"} opacity={"0.7"} rx={"90"} ry={"70"}></ellipse>
<ellipse cx={"1280"} cy={"170"} fill={"#DFDDD0"} opacity={"0.8"} rx={"60"} ry={"50"}></ellipse>
<path d={"M 1020 0 C 1040 180 1100 240 1140 310 C 1170 360 1170 420 1140 500 C 1100 600 1180 750 1300 900 L 1600 900 L 1600 0 Z"} fill={"url(#gulfGradient)"}></path>
<path d={"M 580 430 C 650 370 820 370 940 430 C 970 470 970 520 920 560 C 850 600 700 610 600 560 C 560 520 550 470 580 430 Z"} fill={"url(#lakeGradient)"} stroke={"#AECDC5"} strokeWidth={"2"}></path>
<path d={"M 640 590 C 720 570 860 580 910 630 C 920 680 870 720 780 730 C 690 730 630 680 620 640 C 620 610 630 600 640 590 Z"} fill={"url(#lakeGradient)"} opacity={"0.8"} stroke={"#AECDC5"} strokeWidth={"2"}></path>
<line stroke={"#FFFFFF"} strokeLinecap={"round"} strokeWidth={"5"} x1={"580"} x2={"940"} y1={"490"} y2={"490"}></line>
<line stroke={"#8ABDA9"} strokeDasharray={"6 4"} strokeWidth={"2"} x1={"580"} x2={"940"} y1={"490"} y2={"490"}></line>
<path d={"M 200 480 Q 400 480 540 490"} stroke={"#E2DEC6"} strokeWidth={"4"}></path>
<path d={"M 450 120 L 490 850"} stroke={"#E2DEC6"} strokeWidth={"3"}></path>
<path d={"M 450 490 L 250 820"} stroke={"#E2DEC6"} strokeWidth={"3"}></path>
<path d={"M 520 380 Q 750 250 1000 240"} stroke={"#E2DEC6"} strokeWidth={"2.5"}></path>
<path d={"M 940 490 L 1180 880"} stroke={"#E2DEC6"} strokeWidth={"3"}></path>
<path d={"M 540 490 C 700 490 820 480 960 480 C 1020 450 1050 370 1080 320 C 1120 270 1170 210 1220 180 C 1260 150 1290 150 1330 160"} fill={"none"} id={"corridor28A"} stroke={"#003629"} strokeLinecap={"round"} strokeLinejoin={"round"} strokeWidth={"7"}></path>
<path d={"M 540 490 C 700 490 820 480 960 480 C 1020 450 1050 370 1080 320 C 1120 270 1170 210 1220 180 C 1260 150 1290 150 1330 160"} fill={"none"} stroke={"#9ED1BD"} strokeDasharray={"10 8"} strokeLinecap={"round"} strokeLinejoin={"round"} strokeWidth={"3"}></path>
<path d={"M 520 530 C 530 610 550 690 610 760 C 660 820 730 850 820 860"} fill={"none"} id={"corridor20"} stroke={"#A23E18"} strokeLinecap={"round"} strokeLinejoin={"round"} strokeWidth={"6"}></path>
<path d={"M 520 510 C 470 470 450 390 460 310 C 470 230 500 170 540 110"} fill={"none"} id={"corridor15"} stroke={"#1B4D3E"} strokeLinecap={"round"} strokeLinejoin={"round"} strokeWidth={"6"}></path>
<path d={"M 460 410 C 370 410 280 430 200 450 C 140 460 100 470 60 480"} fill={"none"} id={"corridor32B"} stroke={"#4D2400"} strokeLinecap={"round"} strokeLinejoin={"round"} strokeWidth={"6"}></path>
<text fill={"#707974"} fontFamily={"'DM Sans', sans-serif"} fontSize={"11"} fontWeight={"600"} letterSpacing={"0.1em"} x={"590"} y={"475"}>LAC DE TUNIS</text>
<text fill={"#376757"} fontFamily={"'DM Sans', sans-serif"} fontSize={"12"} fontWeight={"600"} letterSpacing={"0.15em"} x={"1280"} y={"320"}>GOLFE DE TUNIS</text>
<text fill={"#58635F"} fontFamily={"'Playfair Display', serif"} fontSize={"13"} fontStyle={"italic"} x={"440"} y={"580"}>Médina de Tunis</text>
<text fill={"#58635F"} fontFamily={"'Playfair Display', serif"} fontSize={"13"} fontStyle={"italic"} x={"1220"} y={"270"}>Colline de Byrsa</text>
<text fill={"#58635F"} fontFamily={"'Playfair Display', serif"} fontSize={"13"} fontStyle={"italic"} x={"1270"} y={"130"}>Sidi Bou Saïd</text>
</svg>
</div>
<div className={"absolute left-[33%] top-[54%] -translate-x-1/2 -translate-y-1/2 group cursor-pointer"}>
<div className={"relative flex items-center justify-center"}>
<div className={"w-6 h-6 rounded-full bg-surface shadow-md flex items-center justify-center"}>
<div className={"w-3.5 h-3.5 rounded-full bg-primary ring-2 ring-primary-fixed"}></div>
</div>
<div className={"absolute bottom-8 left-1/2 -translate-x-1/2 bg-surface-container-lowest/95 backdrop-blur shadow-md px-2.5 py-1 rounded-lg border-0 whitespace-nowrap transition-transform group-hover:scale-105 pointer-events-auto"}>
<div className={"flex items-center gap-1.5"}>
<span className={"w-2 h-2 rounded-full bg-primary"}></span>
<span className={"font-title-md text-body-md text-on-surface"}>Tunis Marine</span>
<span className={"font-label-sm text-[11px] text-on-surface-variant bg-surface-container-high px-1.5 rounded"}>Hub</span>
</div>
</div>
</div>
</div>
<div className={"absolute left-[59%] top-[53%] -translate-x-1/2 -translate-y-1/2 group cursor-pointer"}>
<div className={"w-4 h-4 rounded-full bg-surface shadow flex items-center justify-center"}>
<div className={"w-2 h-2 rounded-full bg-primary"}></div>
</div>
<div className={"absolute bottom-6 left-1/2 -translate-x-1/2 bg-surface/90 backdrop-blur shadow-sm px-2 py-0.5 rounded text-[11px] font-label-sm text-on-surface whitespace-nowrap"}>{"\n        La Goulette Casino\n      "}</div>
</div>
<div className={"absolute left-[70%] top-[34%] -translate-x-1/2 -translate-y-1/2 group cursor-pointer"}>
<div className={"w-5 h-5 rounded-full bg-surface shadow-md flex items-center justify-center"}>
<div className={"w-2.5 h-2.5 rounded-full bg-primary ring-2 ring-secondary-fixed"}></div>
</div>
<div className={"absolute bottom-7 left-1/2 -translate-x-1/2 bg-surface-container-lowest shadow-md px-2.5 py-1 rounded-lg whitespace-nowrap border-0"}>
<div className={"flex items-center gap-1"}>
<span className={"font-label-sm text-label-sm text-on-surface font-semibold"}>Carthage Byrsa</span>
<span className={"text-secondary font-label-sm text-[11px] font-bold"}>ETA 4 min</span>
</div>
</div>
</div>
<div className={"absolute left-[83%] top-[17%] -translate-x-1/2 -translate-y-1/2 group cursor-pointer"}>
<div className={"w-6 h-6 rounded-full bg-surface shadow-md flex items-center justify-center"}>
<div className={"w-3.5 h-3.5 rounded-full bg-primary"}></div>
</div>
<div className={"absolute bottom-8 left-1/2 -translate-x-1/2 bg-surface-container-lowest/95 backdrop-blur shadow-md px-2.5 py-1 rounded-lg whitespace-nowrap"}>
<div className={"flex items-center gap-1.5"}>
<span className={"font-title-md text-body-md text-on-surface"}>La Marsa Plage</span>
<span className={"bg-primary-fixed text-on-primary-fixed px-1 rounded text-[10px] font-bold"}>Terminus</span>
</div>
</div>
</div>
<div className={"absolute left-[33%] top-[12%] -translate-x-1/2 -translate-y-1/2 group cursor-pointer"}>
<div className={"w-5 h-5 rounded-full bg-surface shadow flex items-center justify-center"}>
<div className={"w-2.5 h-2.5 rounded-full bg-surface-tint"}></div>
</div>
<div className={"absolute top-6 left-1/2 -translate-x-1/2 bg-surface-container-lowest shadow px-2 py-0.5 rounded text-[11px] font-label-sm text-on-surface whitespace-nowrap"}>{"\n        Ariana Centre\n      "}</div>
</div>
<div className={"absolute left-[5%] top-[53%] -translate-x-1/2 -translate-y-1/2 group cursor-pointer"}>
<div className={"w-5 h-5 rounded-full bg-surface shadow flex items-center justify-center"}>
<div className={"w-2.5 h-2.5 rounded-full bg-tertiary"}></div>
</div>
<div className={"absolute bottom-6 left-1/2 -translate-x-1/2 bg-surface-container-lowest shadow px-2 py-0.5 rounded text-[11px] font-label-sm text-on-surface whitespace-nowrap"}>{"\n        Campus Manouba\n      "}</div>
</div>
<div className={"absolute left-[31%] top-[58%] -translate-x-1/2 -translate-y-1/2 group cursor-pointer"}>
<div className={"w-7 h-7 rounded-full bg-secondary text-on-secondary shadow-lg flex items-center justify-center"}>
<span className={"material-symbols-outlined text-[16px]"}>directions_bus</span>
</div>
<div className={"absolute top-8 left-1/2 -translate-x-1/2 bg-surface-container-lowest shadow-md px-2.5 py-1 rounded-lg whitespace-nowrap"}>
<div className={"font-title-md text-body-md text-on-surface"}>Place Barcelone</div>
<div className={"text-[10px] text-secondary font-semibold"}>Regional Transit Central</div>
</div>
</div>
<div className={"absolute left-[65%] top-[39%] -translate-x-1/2 -translate-y-1/2 cursor-pointer z-30 transition-transform hover:scale-110"} id={"bus-marker-primary"}>
<div className={"relative flex flex-col items-center"}>
<div className={"mb-1.5 bg-primary text-on-primary px-2.5 py-0.5 rounded-full shadow-lg flex items-center gap-1.5 font-label-sm text-[11px] tracking-wide animate-bounce"} style={{"animationDuration": "2.5s"}}>
<span className={"material-symbols-outlined text-[12px] text-secondary-container"}>navigation</span>
<span className={"font-bold"}>Line 28A</span>
<span className={"text-on-primary-container"}>•</span>
<span>38 km/h</span>
</div>
<div className={"relative w-12 h-12 rounded-2xl bg-primary text-on-primary shadow-[0_8px_20px_rgba(0,54,41,0.35)] flex items-center justify-center ring-4 ring-white"}>
<span className={"material-symbols-outlined text-[24px]"}>directions_bus</span>
<div className={"absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-emerald-500 border-2 border-white flex items-center justify-center"}>
<span className={"w-1.5 h-1.5 rounded-full bg-white"}></span>
</div>
</div>
<div className={"absolute -inset-2 rounded-2xl bg-primary/20 animate-ping pointer-events-none"} style={{"animationDuration": "3s"}}></div>
</div>
</div>
<div className={"absolute left-[39%] top-[72%] -translate-x-1/2 -translate-y-1/2 cursor-pointer z-20 group"}>
<div className={"relative flex flex-col items-center"}>
<div className={"mb-1 bg-secondary text-on-secondary px-2 py-0.5 rounded-full shadow font-label-sm text-[10px] flex items-center gap-1"}>
<span className={"material-symbols-outlined text-[12px]"}>warning</span>
<span>+6m Delay</span>
</div>
<div className={"w-9 h-9 rounded-xl bg-secondary text-on-secondary shadow-md flex items-center justify-center ring-2 ring-white group-hover:scale-110 transition-transform"}>
<span className={"material-symbols-outlined text-[18px]"}>directions_bus</span>
</div>
</div>
</div>
<div className={"absolute left-[31%] top-[24%] -translate-x-1/2 -translate-y-1/2 cursor-pointer z-20 group"}>
<div className={"relative flex flex-col items-center"}>
<div className={"mb-1 bg-surface-tint text-on-primary px-2 py-0.5 rounded-full shadow font-label-sm text-[10px] flex items-center gap-1"}>
<span>Ariana Express</span>
</div>
<div className={"w-9 h-9 rounded-xl bg-surface-tint text-on-primary shadow-md flex items-center justify-center ring-2 ring-white group-hover:scale-110 transition-transform"}>
<span className={"material-symbols-outlined text-[18px]"}>directions_bus</span>
</div>
</div>
</div>
<div className={"absolute left-[15%] top-[45%] -translate-x-1/2 -translate-y-1/2 cursor-pointer z-20 group"}>
<div className={"relative flex flex-col items-center"}>
<div className={"w-9 h-9 rounded-xl bg-tertiary text-on-tertiary shadow-md flex items-center justify-center ring-2 ring-white group-hover:scale-110 transition-transform"}>
<span className={"material-symbols-outlined text-[18px]"}>directions_bus</span>
</div>
<div className={"mt-1 bg-surface-container-lowest px-1.5 py-0.5 rounded text-[10px] font-label-sm text-on-surface shadow-sm"}>{"\n          #TN-312\n        "}</div>
</div>
</div>
<div className={"absolute top-6 left-6 z-30 flex flex-col gap-space-xs"}>
<div className={"flex flex-col bg-surface-container-lowest shadow-lg rounded-xl overflow-hidden p-1"}>
<button className={"w-10 h-10 flex items-center justify-center text-on-surface hover:bg-surface-container-high rounded-lg transition-colors"} title={"Zoom In"}>
<span className={"material-symbols-outlined text-[20px]"}>add</span>
</button>
<button className={"w-10 h-10 flex items-center justify-center text-on-surface hover:bg-surface-container-high rounded-lg transition-colors"} title={"Zoom Out"}>
<span className={"material-symbols-outlined text-[20px]"}>remove</span>
</button>
</div>
<button className={"w-12 h-12 bg-surface-container-lowest shadow-lg rounded-xl flex items-center justify-center text-primary hover:bg-surface-container-high transition-colors"} title={"Recenter to my location"}>
<span className={"material-symbols-outlined text-[22px]"}>my_location</span>
</button>
<button className={"w-12 h-12 bg-surface-container-lowest shadow-lg rounded-xl flex items-center justify-center text-on-surface hover:bg-surface-container-high transition-colors"} title={"Layer options"}>
<span className={"material-symbols-outlined text-[22px]"}>layers</span>
</button>
</div>
<div className={"absolute bottom-6 left-6 z-30 hidden md:flex items-center gap-space-md bg-surface-container-lowest/90 backdrop-blur-md px-space-md py-space-sm rounded-xl shadow-md"}>
<div className={"flex items-center gap-2"}>
<span className={"w-3 h-3 rounded-full bg-primary"}></span>
<span className={"font-label-sm text-label-sm text-on-surface"}>Line 28A (Coastal)</span>
</div>
<div className={"flex items-center gap-2"}>
<span className={"w-3 h-3 rounded-full bg-secondary"}></span>
<span className={"font-label-sm text-label-sm text-on-surface"}>Line 20 (South)</span>
</div>
<div className={"flex items-center gap-2"}>
<span className={"w-3 h-3 rounded-full bg-surface-tint"}></span>
<span className={"font-label-sm text-label-sm text-on-surface"}>Line 15 (North)</span>
</div>
<div className={"flex items-center gap-1.5 pl-2 border-l border-outline-variant/40"}>
<span className={"w-2 h-2 rounded-full bg-emerald-500"}></span>
<span className={"font-label-sm text-[11px] text-on-surface-variant"}>Congestion Low</span>
</div>
</div>
<div className={"absolute top-6 right-6 bottom-6 w-full max-w-sm sm:max-w-md z-30 flex flex-col pointer-events-auto"}>
<div className={"bg-surface-container-lowest/95 backdrop-blur-xl rounded-2xl shadow-xl flex flex-col h-full overflow-hidden"}>
<div className={"p-space-lg bg-surface-container-low/70 flex items-start justify-between gap-space-sm"}>
<div>
<div className={"flex items-center gap-2 mb-1"}>
<span className={"px-2.5 py-0.5 rounded-full bg-primary text-on-primary font-label-sm text-label-sm font-bold tracking-wide"}>{"\n                BUS #TN-104\n              "}</span>
<span className={"px-2 py-0.5 rounded-full bg-primary-fixed text-on-primary-fixed font-label-sm text-[11px] font-semibold"}>{"\n                Line 28A Express\n              "}</span>
<span className={"flex items-center gap-1 font-label-sm text-[11px] text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded"}>
<span className={"w-1.5 h-1.5 rounded-full bg-emerald-500"}></span>{"\n                On Time\n              "}</span>
</div>
<h2 className={"font-headline-sm text-headline-sm text-primary tracking-tight"}>Tunis Marine ➔ La Marsa</h2>
<p className={"font-body-md text-body-md text-on-surface-variant"}>Via La Goulette, Le Kram & Carthage Byrsa</p>
</div>
<button className={"w-8 h-8 rounded-full bg-surface-container-high flex items-center justify-center text-on-surface-variant hover:text-on-surface transition-colors"}>
<span className={"material-symbols-outlined text-[18px]"}>close</span>
</button>
</div>
<div className={"p-space-md grid grid-cols-3 gap-2 bg-surface-container-lowest"}>
<div className={"bg-surface-container-low p-2.5 rounded-xl flex flex-col"}>
<span className={"font-label-sm text-[11px] text-on-surface-variant"}>Cruising Speed</span>
<div className={"flex items-baseline gap-1 mt-0.5"}>
<span className={"font-title-lg text-title-lg text-primary font-bold"}>38</span>
<span className={"font-label-sm text-[11px] text-on-surface-variant"}>km/h</span>
</div>
</div>
<div className={"bg-surface-container-low p-2.5 rounded-xl flex flex-col"}>
<span className={"font-label-sm text-[11px] text-on-surface-variant"}>Passenger Load</span>
<div className={"flex items-baseline gap-1 mt-0.5"}>
<span className={"font-title-lg text-title-lg text-on-surface font-bold"}>65%</span>
<span className={"font-label-sm text-[11px] text-emerald-700"}>14 seats</span>
</div>
</div>
<div className={"bg-surface-container-low p-2.5 rounded-xl flex flex-col"}>
<span className={"font-label-sm text-[11px] text-on-surface-variant"}>Cabin Temp</span>
<div className={"flex items-baseline gap-1 mt-0.5"}>
<span className={"font-title-lg text-title-lg text-on-surface font-bold"}>22°C</span>
<span className={"material-symbols-outlined text-[14px] text-primary"}>ac_unit</span>
</div>
</div>
</div>
<div className={"px-space-md py-space-xs flex items-center justify-between font-label-sm text-label-sm text-on-surface-variant bg-surface-container-low/40"}>
<div className={"flex items-center gap-1.5"}>
<span className={"material-symbols-outlined text-[16px] text-primary"}>badge</span>
<span>{"Driver: "}<strong className={"text-on-surface"}>Karim Ben Salah</strong>{" (Shift #402)"}</span>
</div>
<div className={"flex items-center gap-2"}>
<span className={"material-symbols-outlined text-[16px] text-primary"} title={"Low Floor Accessible"}>accessible</span>
<span className={"material-symbols-outlined text-[16px] text-primary"} title={"Free Commuter WiFi"}>wifi</span>
<span className={"material-symbols-outlined text-[16px] text-primary"} title={"Air Conditioned"}>nest_thermostat</span>
</div>
</div>
<div className={"flex-1 overflow-y-auto p-space-md space-y-space-sm"}>
<div className={"flex items-center justify-between"}>
<span className={"font-label-sm text-label-sm font-semibold text-on-surface"}>Route Progress</span>
<span className={"font-label-sm text-[11px] text-primary"}>4 stops remaining (18 min)</span>
</div>
<div className={"relative pl-6 space-y-4 before:content-[''] before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-surface-container-highest"}>
<div className={"relative"}>
<span className={"absolute -left-6 top-1 w-4 h-4 rounded-full bg-primary flex items-center justify-center text-on-primary"}>
<span className={"material-symbols-outlined text-[10px]"}>check</span>
</span>
<div className={"flex items-center justify-between"}>
<span className={"font-body-md text-body-md text-on-surface-variant line-through"}>Tunis Marine Hub</span>
<span className={"font-label-sm text-[11px] text-outline"}>14:15 (Dep)</span>
</div>
</div>
<div className={"relative"}>
<span className={"absolute -left-6 top-1 w-4 h-4 rounded-full bg-primary flex items-center justify-center text-on-primary"}>
<span className={"material-symbols-outlined text-[10px]"}>check</span>
</span>
<div className={"flex items-center justify-between"}>
<span className={"font-body-md text-body-md text-on-surface-variant line-through"}>La Goulette Casino</span>
<span className={"font-label-sm text-[11px] text-outline"}>14:27</span>
</div>
</div>
<div className={"relative bg-primary-fixed/20 p-2.5 rounded-xl -ml-2 pl-8"}>
<span className={"absolute left-2 top-3 w-4 h-4 rounded-full bg-secondary flex items-center justify-center ring-4 ring-secondary-fixed"}>
<span className={"w-1.5 h-1.5 rounded-full bg-white"}></span>
</span>
<div className={"flex items-start justify-between"}>
<div>
<div className={"font-title-md text-title-md text-primary font-bold"}>Carthage Byrsa</div>
<div className={"font-label-sm text-[11px] text-secondary font-semibold"}>Next Stop • Arriving in 4 min</div>
</div>
<span className={"px-2 py-0.5 rounded-full bg-secondary text-on-secondary font-label-sm text-[11px] font-bold"}>{"\n                  14:38\n                "}</span>
</div>
</div>
<div className={"relative"}>
<span className={"absolute -left-6 top-1.5 w-3.5 h-3.5 rounded-full bg-surface-container-highest ring-2 ring-white"}></span>
<div className={"flex items-center justify-between"}>
<span className={"font-body-md text-body-md text-on-surface font-medium"}>Sidi Bou Saïd Gare</span>
<span className={"font-label-sm text-[11px] text-on-surface-variant"}>ETA 14:46</span>
</div>
</div>
<div className={"relative"}>
<span className={"absolute -left-6 top-1.5 w-3.5 h-3.5 rounded-full bg-surface-container-highest ring-2 ring-white"}></span>
<div className={"flex items-center justify-between"}>
<span className={"font-body-md text-body-md text-on-surface font-medium"}>La Marsa Plage (Terminus)</span>
<span className={"font-label-sm text-[11px] text-on-surface-variant"}>ETA 14:54</span>
</div>
</div>
</div>
</div>
<div className={"p-space-md bg-surface-container-low flex flex-col gap-space-xs"}>
<div className={"flex items-center gap-2"}>
<button className={"flex-1 py-2.5 px-3 rounded-xl bg-primary text-on-primary hover:bg-primary-container font-label-lg text-label-lg font-medium transition-colors shadow-sm flex items-center justify-center gap-1.5"}>
<span className={"material-symbols-outlined text-[18px]"}>confirmation_number</span>
<span>Ticket (1.200 TND)</span>
</button>
<button className={"py-2.5 px-3 rounded-xl bg-surface-container-high text-on-surface hover:bg-surface-variant font-label-lg text-label-lg transition-colors flex items-center justify-center"} title={"Alert me when 2 stops away"}>
<span className={"material-symbols-outlined text-[20px]"}>notifications_active</span>
</button>
<button className={"py-2.5 px-3 rounded-xl bg-surface-container-high text-on-surface hover:bg-surface-variant font-label-lg text-label-lg transition-colors flex items-center justify-center"} title={"Share Bus Link"}>
<span className={"material-symbols-outlined text-[20px]"}>share</span>
</button>
</div>
<div className={"text-center font-label-sm text-[11px] text-on-surface-variant"}>{"\n            Official Transtu validated smart-ticket validator onboard\n          "}</div>
</div>
</div>
</div>
</div>
<div className={"w-full bg-surface-container py-space-lg"}>
<div className={"max-w-7xl mx-auto px-margin"}>
<div className={"grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-space-md"}>
<div className={"bg-surface-container-lowest p-space-md rounded-2xl shadow-sm flex items-center gap-space-md"}>
<div className={"w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary"}>
<span className={"material-symbols-outlined text-[26px]"}>directions_bus</span>
</div>
<div>
<div className={"font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider"}>Active Fleet</div>
<div className={"font-headline-sm text-headline-sm text-primary font-bold"}>342 Buses</div>
<div className={"font-label-sm text-[11px] text-emerald-700 font-medium"}>96% on-route availability</div>
</div>
</div>
<div className={"bg-surface-container-lowest p-space-md rounded-2xl shadow-sm flex items-center gap-space-md"}>
<div className={"w-12 h-12 rounded-xl bg-secondary/10 flex items-center justify-center text-secondary"}>
<span className={"material-symbols-outlined text-[26px]"}>speed</span>
</div>
<div>
<div className={"font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider"}>Network Speed</div>
<div className={"font-headline-sm text-headline-sm text-on-surface font-bold"}>29.4 km/h</div>
<div className={"font-label-sm text-[11px] text-on-surface-variant"}>Greater Tunis Average</div>
</div>
</div>
<div className={"bg-surface-container-lowest p-space-md rounded-2xl shadow-sm flex items-center gap-space-md"}>
<div className={"w-12 h-12 rounded-xl bg-surface-tint/10 flex items-center justify-center text-surface-tint"}>
<span className={"material-symbols-outlined text-[26px]"}>conversion_path</span>
</div>
<div>
<div className={"font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider"}>Peak Corridor</div>
<div className={"font-title-md text-title-md text-on-surface font-semibold truncate"}>Tunis ↔ Carthage</div>
<div className={"font-label-sm text-[11px] text-secondary font-medium"}>High passenger demand</div>
</div>
</div>
<div className={"bg-surface-container-lowest p-space-md rounded-2xl shadow-sm flex items-center gap-space-md"}>
<div className={"w-12 h-12 rounded-xl bg-secondary-container/20 flex items-center justify-center text-secondary"}>
<span className={"material-symbols-outlined text-[26px]"}>report_problem</span>
</div>
<div>
<div className={"font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider"}>Active Alerts</div>
<div className={"font-headline-sm text-headline-sm text-on-surface font-bold"}>1 Minor Detour</div>
<div className={"font-label-sm text-[11px] text-secondary font-medium"}>Ave Habib Bourguiba work</div>
</div>
</div>
</div>
<div className={"mt-space-lg bg-surface-container-low rounded-2xl p-space-md flex flex-col md:flex-row items-start md:items-center justify-between gap-space-md"}>
<div className={"flex items-center gap-space-md"}>
<div className={"w-3 h-3 rounded-full bg-emerald-500 animate-pulse"}></div>
<div>
<span className={"font-title-md text-title-md text-on-surface font-semibold"}>Tunis Central Interchange Hubs Operating Smoothly</span>
<p className={"font-body-md text-body-md text-on-surface-variant"}>Live telemetry synched with Transtu central dispatch, Bab Saadoun, and Place Barcelone transfer docks.</p>
</div>
</div>
<div className={"flex items-center gap-space-sm whitespace-nowrap"}>
<a className={"font-label-sm text-label-sm text-primary hover:underline font-semibold flex items-center gap-1"} href={"#"}>
<span>Download Regional Offline Map (PDF)</span>
<span className={"material-symbols-outlined text-[16px]"}>download</span>
</a>
</div>
</div>
</div>
</div>
<footer className={"w-full bg-surface-container-low py-space-xl"}><div className={"max-w-7xl mx-auto px-margin grid grid-cols-1 md:grid-cols-3 gap-space-lg"}><div><div className={"flex items-center gap-space-sm mb-space-sm"}><span className={"font-headline-sm text-headline-sm text-primary"}>Smart TUN_MOVE</span></div><p className={"font-body-md text-body-md text-on-surface-variant"}>Official urban public bus mobility platform serving Greater Tunis and regional Tunisian transit corridors.</p></div><div><h4 className={"font-title-md text-title-md text-on-surface mb-space-sm"}>Transit Network</h4><ul className={"space-y-space-xs"}><li><a className={"font-body-md text-body-md text-on-surface-variant hover:text-on-surface transition-colors"} data-path={"live-bus-map"} href={"#"}>Live Bus Map</a></li><li><a className={"font-body-md text-body-md text-on-surface-variant hover:text-on-surface transition-colors"} data-path={"lines-and-timetables"} href={"#"}>Lines & Timetables</a></li><li><a className={"font-body-md text-body-md text-on-surface-variant hover:text-on-surface transition-colors"} data-path={"journey-planner"} href={"#"}>Journey Planner</a></li><li><a className={"font-body-md text-body-md text-on-surface-variant hover:text-on-surface transition-colors"} data-path={"digital-tickets"} href={"#"}>Digital Tickets</a></li></ul></div><div><h4 className={"font-title-md text-title-md text-on-surface mb-space-sm"}>Tunisian Transit Authority</h4><p className={"font-body-md text-body-md text-on-surface-variant"}>33 Avenue du Japon, Montplaisir, 1073 Tunis</p><p className={"font-body-md text-body-md text-on-surface-variant mt-space-xs"}>Helpline: +216 71 904 888</p><p className={"font-body-md text-body-md text-on-surface-variant mt-space-xs"}>contact@tunmove.tn</p></div></div><div className={"max-w-7xl mx-auto px-margin mt-space-lg pt-space-md text-center font-label-sm text-label-sm text-on-surface-variant"}>© 2025 Smart TUN_MOVE. Tunisian Public Transit Authority.</div></footer>
    </div>
  );
}
