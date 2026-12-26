import { Link } from 'react-router-dom';
import useLegacy from '../useLegacy';
import logo from '../assets/logo.png'

const script = "\n  function selectBus(line, route, eta, status, stop) {\n    document.getElementById('map-bus-badge').textContent = line;\n    document.getElementById('map-bus-route').textContent = route;\n    document.getElementById('map-bus-eta').textContent = eta;\n    document.getElementById('map-bus-status').textContent = status;\n    document.getElementById('map-bus-stop').textContent = 'Next: ' + stop;\n  }\n";

export default function Accueil() {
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
<main className={"w-full pt-20 bg-surface"}><div className={"flex flex-col w-full"}>
<section className={"relative w-full overflow-hidden bg-surface-container-low pt-space-xl pb-space-xl"}>
<div className={"absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-secondary/5 pointer-events-none"}></div>
<div className={"max-w-7xl mx-auto px-margin relative z-10"}>
<div className={"grid grid-cols-1 lg:grid-cols-12 gap-space-xl items-center"}>
<div className={"lg:col-span-6 flex flex-col gap-space-lg"}>
<div className={"flex items-center gap-space-sm"}>
</div>
<h1 className={"font-display-lg text-display-lg text-on-surface"}>{"\n            Your City. Your Bus. "}<span className={"text-primary"}>Your Journey.</span>
</h1>
<p className={"font-body-lg text-body-lg text-on-surface-variant max-w-xl"}>{"\n            Découvrez une nouvelle façon de vous déplacer grâce à une plateforme intelligente dédiée au transport public par bus.\n          "}</p>
<div className={"bg-surface-container-lowest rounded-xl p-space-lg shadow-xl"}>
<form className={"grid grid-cols-1 md:grid-cols-12 gap-space-md items-end"} id={"hero-search-form"} data-on-submit={"event.preventDefault(); document.getElementById('journey-planner-section').scrollIntoView({behavior: 'smooth'});"}>
<div className={"md:col-span-5 flex flex-col gap-space-xs"}>
<label className={"font-label-sm text-label-sm text-on-surface-variant uppercase"} htmlFor={"hero-departure"}>Departure Stop</label>
<div className={"flex items-center gap-space-sm bg-surface-container-low rounded-lg px-3 py-2.5"}>
<span className={"material-symbols-outlined text-primary text-[20px]"}>trip_origin</span>
<input className={"w-full bg-transparent font-body-md text-body-md text-on-surface focus:outline-none"} id={"hero-departure"} placeholder={"e.g. Tunis Marine"} type={"text"} defaultValue={"Tunis Marine"} />
</div>
</div>
<div className={"md:col-span-1 flex justify-center pb-1"}>
<button className={"w-9 h-9 rounded-full bg-surface-container flex items-center justify-center text-primary hover:bg-primary-fixed transition-colors"} data-on-click={"const d=document.getElementById('hero-departure');const a=document.getElementById('hero-destination');const t=d.value;d.value=a.value;a.value=t;"} title={"Swap stops"} type={"button"}>
<span className={"material-symbols-outlined text-[18px]"}>swap_horiz</span>
</button>
</div>
<div className={"md:col-span-4 flex flex-col gap-space-xs"}>
<label className={"font-label-sm text-label-sm text-on-surface-variant uppercase"} htmlFor={"hero-destination"}>Destination</label>
<div className={"flex items-center gap-space-sm bg-surface-container-low rounded-lg px-3 py-2.5"}>
<span className={"material-symbols-outlined text-secondary text-[20px]"}>location_on</span>
<input className={"w-full bg-transparent font-body-md text-body-md text-on-surface focus:outline-none"} id={"hero-destination"} placeholder={"e.g. La Marsa"} type={"text"} defaultValue={"La Marsa"} />
</div>
</div>
<div className={"md:col-span-2"}>
<button className={"w-full bg-primary text-on-primary hover:bg-primary-container font-label-lg text-label-lg py-2.5 px-4 rounded-lg flex items-center justify-center gap-space-xs transition-colors shadow-sm"} type={"submit"}>
<span className={"material-symbols-outlined text-[18px]"}>search</span>
<span>Search</span>
</button>
</div>
</form>
<div className={"flex flex-wrap items-center gap-space-sm mt-space-md"}>
<span className={"font-label-sm text-label-sm text-on-surface-variant"}>Popular:</span>
<button className={"px-2.5 py-1 rounded-full bg-surface-container text-on-surface-variant hover:bg-primary-fixed hover:text-on-primary-fixed font-label-sm text-label-sm transition-colors"} data-on-click={"document.getElementById('hero-departure').value='Tunis Marine';document.getElementById('hero-destination').value='La Marsa';"} type={"button"}>Tunis Marine → La Marsa</button>
<button className={"px-2.5 py-1 rounded-full bg-surface-container text-on-surface-variant hover:bg-primary-fixed hover:text-on-primary-fixed font-label-sm text-label-sm transition-colors"} data-on-click={"document.getElementById('hero-departure').value='Place Barcelone';document.getElementById('hero-destination').value='Carthage';"} type={"button"}>Barcelone → Carthage</button>
<button className={"px-2.5 py-1 rounded-full bg-surface-container text-on-surface-variant hover:bg-primary-fixed hover:text-on-primary-fixed font-label-sm text-label-sm transition-colors"} data-on-click={"document.getElementById('hero-departure').value='Bab Saadoun';document.getElementById('hero-destination').value='Ariana';"} type={"button"}>Bab Saadoun → Ariana</button>
</div>
</div>
</div>
<div className={"lg:col-span-6 relative"}>
<div className={"bg-surface-container-lowest rounded-xl p-space-md shadow-xl relative overflow-hidden"}>
<svg className={"w-full h-auto rounded-lg"} viewBox={"0 0 640 420"} xmlns={"http://www.w3.org/2000/svg"}>
<defs>
<linearGradient id={"skyGrad"} x1={"0"} x2={"0"} y1={"0"} y2={"1"}>
<stop offset={"0%"} stopColor={"#eff5f0"}></stop>
<stop offset={"100%"} stopColor={"#baeed9"} stopOpacity={"0.45"}></stop>
</linearGradient>
<linearGradient id={"seaGrad"} x1={"0"} x2={"1"} y1={"0"} y2={"0"}>
<stop offset={"0%"} stopColor={"#1b4d3e"} stopOpacity={"0.22"}></stop>
<stop offset={"100%"} stopColor={"#376757"} stopOpacity={"0.35"}></stop>
</linearGradient>
</defs>
<rect fill={"url(#skyGrad)"} height={"420"} width={"640"}></rect>
<circle cx={"520"} cy={"82"} fill={"#ffb783"} opacity={"0.75"} r={"38"}></circle>
<circle cx={"520"} cy={"82"} fill={"#ffb783"} opacity={"0.2"} r={"54"}></circle>
<path d={"M0 245 Q180 232 360 244 T640 238 L640 290 L0 290 Z"} fill={"url(#seaGrad)"}></path>
<g fill={"#ffffff"} opacity={"0.9"}>
<rect height={"85"} rx={"4"} width={"110"} x={"40"} y={"165"}></rect>
<path d={"M55 250 L55 205 A18 18 0 0 1 91 205 L91 250 Z"} fill={"#1b4d3e"} opacity={"0.18"}></path>
<path d={"M102 250 L102 205 A18 18 0 0 1 138 205 L138 250 Z"} fill={"#1b4d3e"} opacity={"0.18"}></path>
<ellipse cx={"95"} cy={"165"} fill={"#ffffff"} rx={"28"} ry={"18"}></ellipse>
</g>
<g fill={"#ffffff"} opacity={"0.85"}>
<rect height={"65"} rx={"4"} width={"85"} x={"165"} y={"185"}></rect>
<path d={"M180 250 L180 212 A14 14 0 0 1 208 212 L208 250 Z"} fill={"#a23e18"} opacity={"0.2"}></path>
<rect height={"78"} rx={"4"} width={"120"} x={"470"} y={"172"}></rect>
<path d={"M490 250 L490 206 A16 16 0 0 1 522 206 L522 250 Z"} fill={"#1b4d3e"} opacity={"0.2"}></path>
<path d={"M538 250 L538 206 A16 16 0 0 1 570 206 L570 250 Z"} fill={"#1b4d3e"} opacity={"0.2"}></path>
</g>
<g fill={"none"} stroke={"#1b4d3e"} strokeLinecap={"round"} strokeWidth={"4"}>
<path d={"M280 252 Q275 200 288 155"}></path>
<path d={"M425 252 Q432 205 418 165"}></path>
</g>
<g fill={"#376757"}>
<path d={"M288 155 Q260 142 245 160 Q268 156 288 155 Z"}></path>
<path d={"M288 155 Q275 130 296 122 Q294 140 288 155 Z"}></path>
<path d={"M288 155 Q315 138 330 155 Q308 154 288 155 Z"}></path>
<path d={"M418 165 Q392 152 378 168 Q398 165 418 165 Z"}></path>
<path d={"M418 165 Q412 140 432 136 Q426 152 418 165 Z"}></path>
<path d={"M418 165 Q444 150 458 166 Q438 164 418 165 Z"}></path>
</g>
<path d={"M0 325 Q190 268 380 305 T640 285 L640 420 L0 420 Z"} fill={"#2c322f"}></path>
<path d={"M0 355 Q190 298 380 335 T640 315"} fill={"none"} opacity={"0.65"} stroke={"#f5fbf6"} strokeDasharray={"18 14"} strokeWidth={"3"}></path>
<path d={"M30 115 C140 75, 250 135, 360 95 C450 65, 530 105, 610 80"} fill={"none"} opacity={"0.7"} stroke={"#a23e18"} strokeDasharray={"8 6"} strokeWidth={"3"}></path>
<circle cx={"150"} cy={"96"} fill={"#003629"} r={"6"}></circle>
<circle cx={"360"} cy={"95"} fill={"#a23e18"} r={"6"}></circle>
<circle cx={"515"} cy={"92"} fill={"#003629"} r={"6"}></circle>
<g transform={"translate(175, 222)"}>
<animateTransform attributename={"transform"} dur={"4s"} repeatcount={"indefinite"} type={"translate"} values={"170,224; 182,220; 170,224"}></animateTransform>
<ellipse cx={"135"} cy={"94"} fill={"#171d1a"} opacity={"0.35"} rx={"125"} ry={"10"}></ellipse>
<rect fill={"#003629"} height={"72"} rx={"14"} width={"250"} x={"10"} y={"14"}></rect>
<path d={"M10 62 L260 62 L260 74 Q260 86 246 86 L24 86 Q10 86 10 74 Z"} fill={"#a23e18"}></path>
<rect fill={"#baeed9"} height={"28"} opacity={"0.9"} rx={"4"} width={"42"} x={"26"} y={"24"}></rect>
<rect fill={"#baeed9"} height={"28"} opacity={"0.9"} rx={"4"} width={"42"} x={"76"} y={"24"}></rect>
<rect fill={"#baeed9"} height={"28"} opacity={"0.9"} rx={"4"} width={"42"} x={"126"} y={"24"}></rect>
<rect fill={"#baeed9"} height={"28"} opacity={"0.9"} rx={"4"} width={"42"} x={"176"} y={"24"}></rect>
<path d={"M226 24 L248 24 Q256 24 256 34 L256 52 L226 52 Z"} fill={"#baeed9"} opacity={"0.95"}></path>
<rect fill={"#ffffff"} height={"14"} rx={"4"} width={"48"} x={"22"} y={"66"}></rect>
<text fill={"#003629"} fontFamily={"DM Sans, sans-serif"} fontSize={"9"} fontWeight={"700"} textAnchor={"middle"} x={"46"} y={"76"}>28A</text>
<circle cx={"254"} cy={"70"} fill={"#ffb783"} r={"4"}></circle>
<circle cx={"62"} cy={"86"} fill={"#171d1a"} r={"14"}></circle>
<circle cx={"62"} cy={"86"} fill={"#dee4df"} r={"6"}></circle>
<circle cx={"204"} cy={"86"} fill={"#171d1a"} r={"14"}></circle>
<circle cx={"204"} cy={"86"} fill={"#dee4df"} r={"6"}></circle>
</g>
</svg>
<div className={"flex items-center justify-between mt-space-sm px-space-xs"}>
<span className={"font-label-sm text-label-sm text-on-surface-variant"}>TUN_MOVE Electric & Hybrid Fleet</span>
<span className={"font-label-sm text-label-sm text-primary"}>Line 28A • Tunis Marine ↔ La Marsa</span>
</div>
</div>
</div>
</div>
</div>
</section>
<section className={"w-full py-space-xl bg-surface"}>
<div className={"max-w-7xl mx-auto px-margin"}>
<div className={"flex flex-col md:flex-row md:items-end justify-between gap-space-md mb-space-lg"}>
<div>
<span className={"font-label-sm text-label-sm text-secondary uppercase tracking-wider"}>01 / Real-Time Cartography</span>
<h2 className={"font-headline-lg text-headline-lg text-on-surface mt-space-xs"}>Live Bus Map — Greater Tunis</h2>
</div>
<div className={"flex flex-wrap items-center gap-space-sm"}>
<button className={"px-3 py-1.5 rounded-full bg-primary text-on-primary font-label-sm text-label-sm"} data-on-click={"selectBus('28A', 'Tunis Marine → La Marsa', '3 min', 'On Time', 'Avenue Habib Bourguiba')"} type={"button"}>Line 28A</button>
<button className={"px-3 py-1.5 rounded-full bg-secondary text-on-secondary font-label-sm text-label-sm"} data-on-click={"selectBus('15', 'Place Barcelone → Ariana', '6 min', 'Boarding', 'Bab El Khadra')"} type={"button"}>Line 15</button>
<button className={"px-3 py-1.5 rounded-full bg-primary-container text-on-primary font-label-sm text-label-sm"} data-on-click={"selectBus('32B', 'Bab Saadoun → Manouba', '11 min', 'Delayed +2m', 'Le Bardo')"} type={"button"}>Line 32B</button>
</div>
</div>
<div className={"grid grid-cols-1 lg:grid-cols-12 gap-space-lg items-stretch"}>
<div className={"lg:col-span-8 relative rounded-xl overflow-hidden shadow-md min-h-[380px]"}>
<div className={"w-full h-full min-h-[380px] bg-cover bg-center"} data-location={"Tunis, Tunisia"} style={{"backgroundImage": "url('https://lh3.googleusercontent.com/aida-public/AB6AXuBUZtsck_a5_T3hja_GyqsxabrEn3-HeJ2SBnx1CTKd9nT9c-beUp8YWX5m-BjoI3OYSEEQAMoNOJ66bnzRmP0Z7K_zRb1ntnuTCvs5PnX-XReWzI7cCssAZ75vzyLGpm8wqoQutmk-aH8MXgb-wbnjcMGEf7L_Ba8tRoWFhHTsv7H62MVqHTsqKM6XldZvIV5WNmp-PQG_F-UHEM0Mlh173k8SfrGzlvnws51dnog')"}}></div>
<div className={"absolute inset-0 bg-primary/10 pointer-events-none"}></div>
<button className={"absolute top-1/3 left-1/3 bg-primary text-on-primary px-3 py-1.5 rounded-full shadow-lg flex items-center gap-1.5 hover:scale-105 transition-transform"} data-on-click={"selectBus('28A', 'Tunis Marine → La Marsa', '3 min', 'On Time', 'Avenue Habib Bourguiba')"} type={"button"}>
<span className={"material-symbols-outlined text-[16px]"}>directions_bus</span>
<span className={"font-label-sm text-label-sm"}>28A</span>
</button>
<button className={"absolute top-1/2 left-1/2 bg-secondary text-on-secondary px-3 py-1.5 rounded-full shadow-lg flex items-center gap-1.5 hover:scale-105 transition-transform"} data-on-click={"selectBus('15', 'Place Barcelone → Ariana', '6 min', 'Boarding', 'Bab El Khadra')"} type={"button"}>
<span className={"material-symbols-outlined text-[16px]"}>directions_bus</span>
<span className={"font-label-sm text-label-sm"}>15</span>
</button>
<button className={"absolute bottom-1/3 left-1/4 bg-primary-container text-on-primary px-3 py-1.5 rounded-full shadow-lg flex items-center gap-1.5 hover:scale-105 transition-transform"} data-on-click={"selectBus('32B', 'Bab Saadoun → Manouba', '11 min', 'Delayed +2m', 'Le Bardo')"} type={"button"}>
<span className={"material-symbols-outlined text-[16px]"}>directions_bus</span>
<span className={"font-label-sm text-label-sm"}>32B</span>
</button>
</div>
<div className={"lg:col-span-4 bg-surface-container-low rounded-xl p-space-lg flex flex-col justify-between shadow-sm"}>
<div>
<div className={"flex items-center justify-between mb-space-md"}>
<span className={"font-label-sm text-label-sm text-on-surface-variant uppercase"}>Selected Vehicle</span>
<span className={"px-2.5 py-1 rounded-full bg-primary-fixed text-on-primary-fixed font-label-sm text-label-sm"} id={"map-bus-status"}>On Time</span>
</div>
<div className={"flex items-center gap-space-md mb-space-lg"}>
<div className={"w-14 h-14 rounded-xl bg-primary text-on-primary flex items-center justify-center font-headline-md text-headline-md"} id={"map-bus-badge"}>28A</div>
<div className={"min-w-0"}>
<h3 className={"font-title-lg text-title-lg text-on-surface truncate"} id={"map-bus-route"}>Tunis Marine → La Marsa</h3>
<p className={"font-body-md text-body-md text-on-surface-variant truncate"} id={"map-bus-stop"}>Next: Avenue Habib Bourguiba</p>
</div>
</div>
<div className={"bg-surface-container-lowest rounded-lg p-space-md mb-space-md"}>
<div className={"flex items-center justify-between"}>
<span className={"font-body-md text-body-md text-on-surface-variant"}>Estimated Arrival</span>
<span className={"font-headline-md text-headline-md text-primary"} id={"map-bus-eta"}>3 min</span>
</div>
</div>
</div>
<a className={"w-full bg-primary text-on-primary hover:bg-primary-container font-label-lg text-label-lg py-3 px-4 rounded-lg flex items-center justify-center gap-space-sm transition-colors"} data-path={"live-map"} href={"/map"}>

<span className={"material-symbols-outlined text-[18px]"}>map</span>
<span>Open Full Live Map</span>
</a>
</div>
</div>
</div>
</section>
<section className={"w-full py-space-xl bg-surface-container-low"}>
<div className={"max-w-7xl mx-auto px-margin"}>
<div className={"flex flex-col md:flex-row md:items-end justify-between gap-space-md mb-space-lg"}>
<div>
<span className={"font-label-sm text-label-sm text-secondary uppercase tracking-wider"}>02 / Live Schedule</span>
<h2 className={"font-headline-lg text-headline-lg text-on-surface mt-space-xs"}>Next Bus Departures</h2>
</div>
<a className={"font-label-lg text-label-lg text-primary hover:underline flex items-center gap-space-xs"} data-path={"lines-and-timetables"} href={"#"}>
<span>View All 48 Lines</span>
<span className={"material-symbols-outlined text-[18px]"}>arrow_forward</span>
</a>
</div>
<div className={"bg-surface-container-lowest rounded-xl shadow-sm overflow-hidden"}>
<div className={"hidden md:grid grid-cols-12 gap-space-md px-space-lg py-space-md bg-surface-container text-on-surface-variant font-label-sm text-label-sm uppercase"}>
<div className={"col-span-2"}>Bus Line</div>
<div className={"col-span-3"}>Departure Stop</div>
<div className={"col-span-3"}>Destination</div>
<div className={"col-span-1"}>Next</div>
<div className={"col-span-1"}>Est. Arr.</div>
<div className={"col-span-2 text-right"}>Status</div>
</div>
<div className={"flex flex-col"}>
<div className={"grid grid-cols-1 md:grid-cols-12 gap-space-md px-space-lg py-space-md items-center bg-surface-container-lowest hover:bg-surface-container-low transition-colors"}>
<div className={"md:col-span-2 flex items-center gap-space-sm"}>
<span className={"px-3 py-1 rounded-lg bg-primary text-on-primary font-title-md text-title-md"}>28A</span>
</div>
<div className={"md:col-span-3 font-body-lg text-body-lg text-on-surface"}>Tunis Marine</div>
<div className={"md:col-span-3 font-body-lg text-body-lg text-on-surface-variant"}>La Marsa Plage</div>
<div className={"md:col-span-1 font-title-md text-title-md text-primary"}>08:45</div>
<div className={"md:col-span-1 font-body-md text-body-md text-on-surface-variant"}>09:20</div>
<div className={"md:col-span-2 md:text-right"}>
<span className={"inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary-fixed text-on-primary-fixed font-label-sm text-label-sm"}>On Time</span>
</div>
</div>
<div className={"grid grid-cols-1 md:grid-cols-12 gap-space-md px-space-lg py-space-md items-center bg-surface-container-low/50 hover:bg-surface-container-low transition-colors"}>
<div className={"md:col-span-2 flex items-center gap-space-sm"}>
<span className={"px-3 py-1 rounded-lg bg-secondary text-on-secondary font-title-md text-title-md"}>15</span>
</div>
<div className={"md:col-span-3 font-body-lg text-body-lg text-on-surface"}>Place Barcelone</div>
<div className={"md:col-span-3 font-body-lg text-body-lg text-on-surface-variant"}>Ariana Centre</div>
<div className={"md:col-span-1 font-title-md text-title-md text-secondary"}>08:48</div>
<div className={"md:col-span-1 font-body-md text-body-md text-on-surface-variant"}>09:15</div>
<div className={"md:col-span-2 md:text-right"}>
<span className={"inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-tertiary-fixed text-on-tertiary-fixed font-label-sm text-label-sm"}>Boarding</span>
</div>
</div>
<div className={"grid grid-cols-1 md:grid-cols-12 gap-space-md px-space-lg py-space-md items-center bg-surface-container-lowest hover:bg-surface-container-low transition-colors"}>
<div className={"md:col-span-2 flex items-center gap-space-sm"}>
<span className={"px-3 py-1 rounded-lg bg-primary-container text-on-primary font-title-md text-title-md"}>32B</span>
</div>
<div className={"md:col-span-3 font-body-lg text-body-lg text-on-surface"}>Bab Saadoun</div>
<div className={"md:col-span-3 font-body-lg text-body-lg text-on-surface-variant"}>Campus Manouba</div>
<div className={"md:col-span-1 font-title-md text-title-md text-on-surface"}>08:55</div>
<div className={"md:col-span-1 font-body-md text-body-md text-on-surface-variant"}>09:28</div>
<div className={"md:col-span-2 md:text-right"}>
<span className={"inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-error-container text-on-error-container font-label-sm text-label-sm"}>Delayed +4m</span>
</div>
</div>
<div className={"grid grid-cols-1 md:grid-cols-12 gap-space-md px-space-lg py-space-md items-center bg-surface-container-low/50 hover:bg-surface-container-low transition-colors"}>
<div className={"md:col-span-2 flex items-center gap-space-sm"}>
<span className={"px-3 py-1 rounded-lg bg-primary text-on-primary font-title-md text-title-md"}>47</span>
</div>
<div className={"md:col-span-3 font-body-lg text-body-lg text-on-surface"}>Carthage Byrsa</div>
<div className={"md:col-span-3 font-body-lg text-body-lg text-on-surface-variant"}>Lac 2</div>
<div className={"md:col-span-1 font-title-md text-title-md text-primary"}>09:02</div>
<div className={"md:col-span-1 font-body-md text-body-md text-on-surface-variant"}>09:24</div>
<div className={"md:col-span-2 md:text-right"}>
<span className={"inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary-fixed text-on-primary-fixed font-label-sm text-label-sm"}>On Time</span>
</div>
</div>
</div>
</div>
</div>
</section>
<section className={"w-full py-space-xl bg-surface"} id={"journey-planner-section"}>
<div className={"max-w-7xl mx-auto px-margin"}>
<div className={"grid grid-cols-1 lg:grid-cols-12 gap-space-xl items-start"}>
<div className={"lg:col-span-6 bg-surface-container-low rounded-xl p-space-lg"}>
<span className={"font-label-sm text-label-sm text-secondary uppercase tracking-wider"}>03 / Route Architecture</span>
<h2 className={"font-headline-md text-headline-md text-on-surface mt-space-xs mb-space-lg"}>Line 28A • Coastal Express</h2>
<div className={"relative pl-6 flex flex-col gap-space-lg"}>
<div className={"absolute left-[11px] top-2 bottom-2 w-0.5 bg-primary"}></div>
<div className={"relative flex items-center justify-between"}>
<div className={"flex items-center gap-space-md"}>
<span className={"absolute -left-6 w-5 h-5 rounded-full bg-primary flex items-center justify-center"}>
<span className={"w-2 h-2 rounded-full bg-on-primary"}></span>
</span>
<div>
<p className={"font-title-md text-title-md text-on-surface"}>Tunis Marine</p>
<p className={"font-body-md text-body-md text-on-surface-variant"}>Central Hub • TGM Connection</p>
</div>
</div>
<span className={"font-label-sm text-label-sm text-primary"}>00 min</span>
</div>
<div className={"relative flex items-center justify-between"}>
<div className={"flex items-center gap-space-md"}>
<span className={"absolute -left-6 w-5 h-5 rounded-full bg-surface-container-lowest flex items-center justify-center shadow-sm"}>
<span className={"w-2.5 h-2.5 rounded-full bg-primary"}></span>
</span>
<div>
<p className={"font-title-md text-title-md text-on-surface"}>La Goulette</p>
<p className={"font-body-md text-body-md text-on-surface-variant"}>Port & Coastal Avenue</p>
</div>
</div>
<span className={"font-label-sm text-label-sm text-on-surface-variant"}>14 min</span>
</div>
<div className={"relative flex items-center justify-between"}>
<div className={"flex items-center gap-space-md"}>
<span className={"absolute -left-6 w-5 h-5 rounded-full bg-secondary flex items-center justify-center"}>
<span className={"w-2 h-2 rounded-full bg-on-secondary"}></span>
</span>
<div>
<p className={"font-title-md text-title-md text-on-surface"}>Carthage Hannibal</p>
<p className={"font-body-md text-body-md text-on-surface-variant"}>Bus 28A Currently Approaching</p>
</div>
</div>
<span className={"font-label-sm text-label-sm text-secondary"}>24 min</span>
</div>
<div className={"relative flex items-center justify-between"}>
<div className={"flex items-center gap-space-md"}>
<span className={"absolute -left-6 w-5 h-5 rounded-full bg-primary flex items-center justify-center"}>
<span className={"w-2 h-2 rounded-full bg-on-primary"}></span>
</span>
<div>
<p className={"font-title-md text-title-md text-on-surface"}>La Marsa Plage</p>
<p className={"font-body-md text-body-md text-on-surface-variant"}>Terminus • Corniche</p>
</div>
</div>
<span className={"font-label-sm text-label-sm text-primary"}>35 min</span>
</div>
</div>
</div>
<div className={"lg:col-span-6 bg-surface-container-lowest rounded-xl p-space-lg shadow-md"}>
<div className={"flex items-center justify-between mb-space-md"}>
<div>
<span className={"font-label-sm text-label-sm text-secondary uppercase tracking-wider"}>Smart Journey Planner</span>
<h3 className={"font-headline-md text-headline-md text-on-surface mt-space-xs"}>Suggested Itinerary</h3>
</div>
<span className={"px-3 py-1 rounded-full bg-primary-fixed text-on-primary-fixed font-label-sm text-label-sm"}>Fastest</span>
</div>
<div className={"grid grid-cols-3 gap-space-md bg-surface-container-low rounded-lg p-space-md mb-space-lg"}>
<div>
<p className={"font-label-sm text-label-sm text-on-surface-variant"}>Duration</p>
<p className={"font-title-lg text-title-lg text-primary"}>35 min</p>
</div>
<div>
<p className={"font-label-sm text-label-sm text-on-surface-variant"}>Transfers</p>
<p className={"font-title-lg text-title-lg text-on-surface"}>Direct (0)</p>
</div>
<div>
<p className={"font-label-sm text-label-sm text-on-surface-variant"}>Suggested Route</p>
<p className={"font-title-lg text-title-lg text-secondary"}>Line 28A</p>
</div>
</div>
<p className={"font-body-md text-body-md text-on-surface-variant mb-space-lg"}>{"\n            Board Line 28A at Tunis Marine Platform 2. Enjoy air-conditioned seating with real-time stop announcements all the way to La Marsa Plage.\n          "}</p>
<a className={"w-full bg-primary text-on-primary hover:bg-primary-container font-label-lg text-label-lg py-3 px-4 rounded-lg flex items-center justify-center gap-space-sm transition-colors"} data-path={"journey-planner"} href={"#"}>
<span>Customize Journey</span>
<span className={"material-symbols-outlined text-[18px]"}>arrow_forward</span>
</a>
</div>
</div>
</div>
</section>
<section className={"w-full py-space-xl bg-surface-container-low"}>
<div className={"max-w-7xl mx-auto px-margin"}>
<div className={"grid grid-cols-1 lg:grid-cols-12 gap-space-xl items-center"}>
<div className={"lg:col-span-6"}>
<span className={"font-label-sm text-label-sm text-secondary uppercase tracking-wider"}>04 / Contactless Mobility</span>
<h2 className={"font-headline-lg text-headline-lg text-on-surface mt-space-xs mb-space-md"}>Digital Tickets, Instant Boarding</h2>
<p className={"font-body-lg text-body-lg text-on-surface-variant mb-space-lg"}>{"\n            Purchase your bus ticket online in seconds without prior seat reservation. Simply scan your QR code upon boarding any Smart TUN_MOVE vehicle.\n          "}</p>
<a className={"inline-flex items-center gap-space-sm bg-primary text-on-primary hover:bg-primary-container font-label-lg text-label-lg py-3 px-6 rounded-lg transition-colors"} data-path={"digital-tickets"} href={"#"}>
<span className={"material-symbols-outlined text-[18px]"}>qr_code_2</span>
<span>Buy Digital Ticket</span>
</a>
</div>
<div className={"lg:col-span-6 flex justify-center"}>
<div className={"w-full max-w-md bg-primary text-on-primary rounded-xl p-space-lg shadow-xl"}>
<div className={"flex items-center justify-between mb-space-md"}>
<span className={"font-headline-sm text-headline-sm"}>Smart TUN_MOVE</span>
<span className={"px-3 py-1 rounded-full bg-primary-fixed text-on-primary-fixed font-label-sm text-label-sm"}>Valid Ticket</span>
</div>
<div className={"bg-surface-container-lowest text-on-surface rounded-lg p-space-md flex items-center justify-between gap-space-md"}>
<div className={"flex flex-col gap-space-xs"}>
<span className={"font-label-sm text-label-sm text-on-surface-variant uppercase"}>Ticket Number</span>
<span className={"font-title-md text-title-md text-on-surface"}>#TM-2025-8841</span>
<span className={"font-label-sm text-label-sm text-on-surface-variant uppercase mt-space-sm"}>Bus Line</span>
<span className={"font-title-md text-title-md text-primary"}>Line 28A • Zone 1</span>
<span className={"font-label-sm text-label-sm text-on-surface-variant uppercase mt-space-sm"}>Purchase Date</span>
<span className={"font-body-md text-body-md text-on-surface"}>15 May 2025</span>
</div>
<div className={"w-28 h-28 bg-surface-container-low rounded-lg flex items-center justify-center p-2"}>
<span className={"material-symbols-outlined text-primary text-[84px]"}>qr_code_2</span>
</div>
</div>
</div>
</div>
</div>
</div>
</section>
<section className={"w-full py-space-xl bg-surface"}>
<div className={"max-w-7xl mx-auto px-margin"}>
<div className={"grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-space-lg"}>
<div className={"bg-surface-container-low rounded-xl p-space-lg"}>
<span className={"material-symbols-outlined text-primary text-[28px] mb-space-sm"}>directions_bus</span>
<p className={"font-display-lg text-display-lg text-primary"}>342</p>
<p className={"font-title-md text-title-md text-on-surface mt-space-xs"}>Active Buses</p>
<p className={"font-body-md text-body-md text-on-surface-variant"}>Currently operating across Greater Tunis</p>
</div>
<div className={"bg-surface-container-low rounded-xl p-space-lg"}>
<span className={"material-symbols-outlined text-secondary text-[28px] mb-space-sm"}>route</span>
<p className={"font-display-lg text-display-lg text-secondary"}>48</p>
<p className={"font-title-md text-title-md text-on-surface mt-space-xs"}>Available Lines</p>
<p className={"font-body-md text-body-md text-on-surface-variant"}>Urban & coastal transit corridors</p>
</div>
<div className={"bg-surface-container-low rounded-xl p-space-lg"}>
<span className={"material-symbols-outlined text-primary text-[28px] mb-space-sm"}>schedule</span>
<p className={"font-headline-lg text-headline-lg text-on-surface"}>128</p>
<p className={"font-title-md text-title-md text-on-surface mt-space-xs"}>Upcoming Departures</p>
<p className={"font-body-md text-body-md text-on-surface-variant"}>Scheduled in the next 30 minutes</p>
</div>
<div className={"bg-tertiary-fixed rounded-xl p-space-lg text-on-tertiary-fixed"}>
<span className={"material-symbols-outlined text-on-tertiary-fixed text-[28px] mb-space-sm"}>campaign</span>
<p className={"font-headline-md text-headline-md"}>1 Alert</p>
<p className={"font-title-md text-title-md mt-space-xs"}>Transport Alerts</p>
<p className={"font-body-md text-body-md mt-space-xs"}>Line 32B minor delay (+4m) near Le Bardo.</p>
</div>
</div>
</div>
</section>
</div>
</main>
<footer className={"w-full bg-surface-container-low py-space-xl"}>
<div className={"max-w-7xl mx-auto px-margin grid grid-cols-1 md:grid-cols-3 gap-space-lg"}>
<div>
<div className={"flex items-center gap-space-sm mb-space-sm"}>
<span className={"font-headline-sm text-headline-sm text-primary"}>Smart TUN_MOVE</span></div><p className={"font-body-md text-body-md text-on-surface-variant"}>Official urban public bus mobility platform serving Greater Tunis and regional Tunisian transit corridors.</p></div><div><h4 className={"font-title-md text-title-md text-on-surface mb-space-sm"}>Transit Network</h4><ul className={"space-y-space-xs"}><li><a className={"font-body-md text-body-md text-on-surface-variant hover:text-on-surface transition-colors"} data-path={"live-map"} href={"#"}>Live Bus Map</a></li><li><a className={"font-body-md text-body-md text-on-surface-variant hover:text-on-surface transition-colors"} data-path={"lines-and-timetables"} href={"#"}>Lines & Timetables</a></li><li><a className={"font-body-md text-body-md text-on-surface-variant hover:text-on-surface transition-colors"} data-path={"journey-planner"} href={"#"}>Journey Planner</a></li><li><a className={"font-body-md text-body-md text-on-surface-variant hover:text-on-surface transition-colors"} data-path={"digital-tickets"} href={"#"}>Digital Tickets</a></li></ul></div><div><h4 className={"font-title-md text-title-md text-on-surface mb-space-sm"}>Tunisian Transit Authority</h4><p className={"font-body-md text-body-md text-on-surface-variant"}>33 Avenue du Japon, Montplaisir, 1073 Tunis</p><p className={"font-body-md text-body-md text-on-surface-variant mt-space-xs"}>Helpline: +216 71 904 888</p><p className={"font-body-md text-body-md text-on-surface-variant mt-space-xs"}>contact@tunmove.tn</p></div></div><div className={"max-w-7xl mx-auto px-margin mt-space-lg pt-space-md text-center font-label-sm text-label-sm text-on-surface-variant"}>© 2025 Smart TUN_MOVE. Tunisian Public Transit Authority.</div></footer>
    </div>
  );
}
