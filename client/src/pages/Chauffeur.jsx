import useLegacy from '../useLegacy';
import { useNavigate } from 'react-router-dom';
import logo from '../assets/logo.png';
const script = "\n  (function () {\n    const startBtn = document.getElementById('btn-start-trip');\n    const endBtn = document.getElementById('btn-end-trip');\n    const statusDot = document.getElementById('trip-status-dot');\n    const statusText = document.getElementById('trip-status-text');\n    const timerEl = document.getElementById('trip-timer');\n    const nextStopBtn = document.getElementById('btn-next-stop');\n    const delayBtn = document.getElementById('btn-report-delay');\n    const incidentBtn = document.getElementById('btn-report-incident');\n    const toast = document.getElementById('driver-toast');\n    const toastMsg = document.getElementById('driver-toast-msg');\n\n    let timerInterval = null;\n    let seconds = 0;\n\n    function showToast(message) {\n      toastMsg.textContent = message;\n      toast.classList.remove('hidden');\n      toast.classList.add('flex');\n      setTimeout(() => {\n        toast.classList.add('hidden');\n        toast.classList.remove('flex');\n      }, 3000);\n    }\n\n    function formatTime(totalSeconds) {\n      const hrs = String(Math.floor(totalSeconds / 3600)).padStart(2, '0');\n      const mins = String(Math.floor((totalSeconds % 3600) / 60)).padStart(2, '0');\n      const secs = String(totalSeconds % 60).padStart(2, '0');\n      return hrs + ':' + mins + ':' + secs;\n    }\n\n    startBtn.addEventListener('click', () => {\n      startBtn.disabled = true;\n      startBtn.classList.add('opacity-50');\n      endBtn.disabled = false;\n      statusDot.className = 'w-3 h-3 rounded-full bg-primary animate-pulse';\n      statusText.textContent = 'Trip In Progress';\n      if (!timerInterval) {\n        timerInterval = setInterval(() => {\n          seconds++;\n          timerEl.textContent = formatTime(seconds);\n        }, 1000);\n      }\n      showToast('Trip started for Line 28A');\n    });\n\n    endBtn.addEventListener('click', () => {\n      endBtn.disabled = true;\n      startBtn.disabled = false;\n      startBtn.classList.remove('opacity-50');\n      statusDot.className = 'w-3 h-3 rounded-full bg-secondary';\n      statusText.textContent = 'Trip Completed';\n      clearInterval(timerInterval);\n      timerInterval = null;\n      showToast('Trip ended and logged to Dispatch');\n    });\n\n    nextStopBtn.addEventListener('click', () => {\n      const items = Array.from(document.querySelectorAll('.stop-item'));\n      const currentIndex = items.findIndex((el) => el.dataset.status === 'current');\n      if (currentIndex !== -1) {\n        const currentEl = items[currentIndex];\n        currentEl.dataset.status = 'cleared';\n        currentEl.className = 'stop-item relative flex items-center justify-between gap-space-md p-space-md rounded-xl bg-surface-container-low';\n        const badge = currentEl.querySelector('span:last-child');\n        if (badge) {\n          badge.className = 'px-2.5 py-1 rounded-full bg-primary-fixed text-on-primary-fixed font-label-sm text-label-sm shrink-0';\n          badge.textContent = 'Cleared';\n        }\n        const title = currentEl.querySelector('p:first-child');\n        const sub = currentEl.querySelector('p:last-child');\n        if (title) title.className = 'font-title-md text-title-md text-on-surface truncate';\n        if (sub) sub.className = 'font-body-md text-body-md text-on-surface-variant';\n\n        if (currentIndex + 1 < items.length) {\n          const nextEl = items[currentIndex + 1];\n          nextEl.dataset.status = 'current';\n          nextEl.className = 'stop-item relative flex items-center justify-between gap-space-md p-space-md rounded-xl bg-primary text-on-primary shadow-md';\n          const nextBadge = nextEl.querySelector('span:last-child');\n          if (nextBadge) {\n            nextBadge.className = 'px-2.5 py-1 rounded-full bg-tertiary-fixed text-on-tertiary-fixed font-label-sm text-label-sm shrink-0';\n            nextBadge.textContent = 'Next Stop';\n          }\n          const nextTitle = nextEl.querySelector('p:first-child');\n          const nextSub = nextEl.querySelector('p:last-child');\n          if (nextTitle) nextTitle.className = 'font-title-md text-title-md text-on-primary truncate';\n          if (nextSub) nextSub.className = 'font-body-md text-body-md text-on-primary-container';\n          showToast('Stop cleared. Advancing to next stop.');\n        } else {\n          showToast('All stops cleared for Line 28A.');\n        }\n      }\n    });\n\n    delayBtn.addEventListener('click', () => showToast('Delay report sent to Operations Console'));\n    incidentBtn.addEventListener('click', () => showToast('Incident alert dispatched to Control Center'));\n\n    document.querySelectorAll('.dismiss-notif').forEach((btn) => {\n      btn.addEventListener('click', (e) => {\n        const card = e.currentTarget.closest('.notification-card');\n        if (card) card.remove();\n      });\n    });\n  })();\n";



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

export default function Chauffeur() {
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
    <span className={"material-symbols-outlined mr-space-sm text-[20px]"}>person</span>profile</a>
    <a className={"flex items-center px-space-md py-space-sm rounded-lg font-label-lg text-label-lg text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors"} data-path={"driver-portal"} href={"Bus"}>
      <span className={"material-symbols-outlined mr-space-sm text-[20px]"}>directions_bus</span>Bus</a>
    <a className={"flex items-center px-space-md py-space-sm rounded-lg font-label-lg text-label-lg text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors"} data-path={"driver-portal"} href={"Personnel"}>
      <span className={"material-symbols-outlined mr-space-sm text-[20px]"}>map</span>Trajet</a>
      <a className={"flex items-center px-space-md py-space-sm rounded-lg font-label-lg text-label-lg text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors"} data-path={"live-map"} href={"Reclamations"}>
      <span className={"material-symbols-outlined mr-space-sm text-[20px]"}>report_problem</span>Reclamations</a>
      
    </nav>
     <LogoutButton />
  </aside>
<div className={"pl-64"}><header className={"fixed top-0 left-64 right-0 h-16 bg-surface/80 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)] z-40 px-space-xl flex items-center justify-between"}><span className={"font-title-md text-title-md text-on-surface-variant"}>Operations Console</span><div className={"flex items-center gap-space-md"}><a className={"font-label-lg text-label-lg text-on-surface-variant hover:text-on-surface transition-colors"} data-path={"passenger-portal"} href={"#"}>Passenger View</a><div className={"w-8 h-8 rounded-full bg-primary flex items-center justify-center"}><span className={"material-symbols-outlined text-on-primary text-[18px]"}>person</span></div></div></header><main className={"relative pt-16 bg-surface px-space-xl py-space-lg"}><div className={"flex flex-col w-full gap-space-xl"}>
<section className={"grid grid-cols-1 lg:grid-cols-12 gap-space-lg items-stretch"}>
<div className={"lg:col-span-7 bg-surface-container-lowest rounded-xl p-space-lg shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-space-lg"}>
<div className={"flex items-center gap-space-md min-w-0"}>
<div className={"relative shrink-0"}>
<img className={"w-16 h-16 rounded-xl object-cover shadow-sm"} data-alt={"Editorial portrait of a confident Tunisian male bus driver in his late 30s wearing a crisp forest green transit uniform shirt, warm natural Mediterranean morning sunlight, soft limestone background, shallow depth of field, calm and professional expression"} src={"https://lh3.googleusercontent.com/aida-public/AB6AXuC6qQAUiYSONBTZLLXdoR0l6ExWUzLr-esDIgP3UMk2kR1NxMC08riZw2HivFPRVafZJZTSD3b0642ZMgrrjV-e6URZbmmw1RnUukcBceDNYDaqYgoOf06poxkpd6XV0NiEbGo_-y3ivV-ttYwCgfpnynfUWbtZ7iRZq1ZvykirFfedPkPezruro6WqOpjWtiyAYC81jX9tMAcozp8pgGM4DSEW2F35O6DBqpr53To"} />
<span className={"absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-primary-fixed flex items-center justify-center shadow-sm"}>
<span className={"w-2 h-2 rounded-full bg-primary"}></span>
</span>
</div>
<div className={"min-w-0"}>
<div className={"flex items-center gap-space-sm flex-wrap"}>
<span className={"font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant"}>Driver Console</span>
<span className={"font-label-sm text-label-sm px-2 py-0.5 rounded-full bg-surface-container text-on-surface-variant"}>#DRV-402</span>
</div>
<h1 className={"font-headline-sm text-headline-sm text-on-surface truncate mt-0.5"}>Karim Ben Salah</h1>
<p className={"font-body-md text-body-md text-on-surface-variant mt-0.5"}>Morning Shift • 06:00 – 14:00</p>
</div>
</div>
<div className={"w-full sm:w-auto bg-surface-container-low rounded-xl p-space-md flex items-center gap-space-md shrink-0"}>
<div className={"w-12 h-12 rounded-lg bg-primary-fixed flex items-center justify-center text-on-primary-fixed shrink-0"}>
<span className={"material-symbols-outlined text-[24px]"} style={{"fontVariationSettings": "'FILL' 1"}}>directions_bus</span>
</div>
<div className={"min-w-0"}>
<span className={"font-label-sm text-label-sm text-on-surface-variant block"}>Assigned Vehicle</span>
<span className={"font-title-md text-title-md text-on-surface block"}>Bus #TN-204</span>
<span className={"font-body-md text-body-md text-on-surface-variant block"}>Mercedes Citaro</span>
</div>
<div className={"pl-space-sm hidden sm:flex flex-col items-end"}>
<svg aria-hidden={"true"} className={"w-10 h-10 text-primary"} viewBox={"0 0 36 36"}>
<path className={"text-surface-container-highest"} d={"M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"} fill={"none"} stroke={"currentColor"} strokeWidth={"3"}></path>
<path className={"text-primary"} d={"M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"} fill={"none"} stroke={"currentColor"} strokeDasharray={"92, 100"} strokeLinecap={"round"} strokeWidth={"3"}></path>
<text className={"fill-on-surface font-label-sm text-[9px] font-semibold"} textAnchor={"middle"} x={"18"} y={"21"}>92%</text>
</svg>
</div>
</div>
</div>
<div className={"lg:col-span-5 bg-primary text-on-primary rounded-xl p-space-lg shadow-md flex flex-col justify-between relative overflow-hidden"}>
<div className={"flex items-center justify-between gap-space-sm relative z-10"}>
<div className={"flex items-center gap-space-sm"}>
<span className={"px-3 py-1 rounded-lg bg-primary-container text-on-primary font-title-md text-title-md"}>Line 28A</span>
<span className={"font-label-sm text-label-sm text-on-primary-container uppercase tracking-wider"}>Express Corridor</span>
</div>
<div className={"flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-container-lowest text-on-surface shadow-sm"} id={"gps-badge"}>
<span className={"w-2.5 h-2.5 rounded-full bg-primary animate-pulse"}></span>
<span className={"font-label-sm text-label-sm text-primary"}>GPS Active / Live</span>
</div>
</div>
<div className={"mt-space-md relative z-10"}>
<div className={"flex items-center gap-space-sm flex-wrap font-headline-sm text-headline-sm text-on-primary"}>
<span>Tunis Marine</span>
<span className={"material-symbols-outlined text-[20px] text-on-primary-container"}>arrow_forward</span>
<span>La Goulette</span>
<span className={"material-symbols-outlined text-[20px] text-on-primary-container"}>arrow_forward</span>
<span>La Marsa</span>
</div>
<p className={"font-body-md text-body-md text-on-primary-container mt-1"}>18.4 km • 14 Scheduled Stops • Est. 42 min</p>
</div>
</div>
</section>
<section className={"bg-surface-container-low rounded-xl p-space-md sm:p-space-lg shadow-sm flex flex-col md:flex-row items-stretch md:items-center justify-between gap-space-md"}>
<div className={"flex items-center gap-space-lg"}>
<div>
<span className={"font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant block"}>Trip Status</span>
<div className={"flex items-center gap-space-sm mt-0.5"}>
<span className={"w-3 h-3 rounded-full bg-outline"} id={"trip-status-dot"}></span>
<span className={"font-title-lg text-title-lg text-on-surface"} id={"trip-status-text"}>Ready to Depart</span>
</div>
</div>
<div className={"hidden sm:block pl-space-lg"}>
<span className={"font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant block"}>Elapsed Time</span>
<span className={"font-title-lg text-title-lg text-on-surface tabular-nums"} id={"trip-timer"}>00:00:00</span>
</div>
</div>
<div className={"grid grid-cols-2 gap-space-md w-full md:w-auto md:min-w-[380px]"}>
<button className={"flex items-center justify-center gap-space-sm px-space-lg py-space-md rounded-xl bg-primary text-on-primary font-title-md text-title-md shadow-md hover:bg-primary-container active:scale-[0.98] transition-all cursor-pointer"} id={"btn-start-trip"} type={"button"}>
<span className={"material-symbols-outlined text-[24px]"} style={{"fontVariationSettings": "'FILL' 1"}}>play_arrow</span>
<span>Start Trip</span>
</button>
<button className={"flex items-center justify-center gap-space-sm px-space-lg py-space-md rounded-xl bg-secondary text-on-secondary font-title-md text-title-md shadow-md hover:opacity-90 active:scale-[0.98] transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"} disabled id={"btn-end-trip"} type={"button"}>
<span className={"material-symbols-outlined text-[24px]"} style={{"fontVariationSettings": "'FILL' 1"}}>stop</span>
<span>End Trip</span>
</button>
</div>
</section>
<section className={"grid grid-cols-1 lg:grid-cols-12 gap-space-xl items-start"}>
<div className={"lg:col-span-7 bg-surface-container-lowest rounded-xl p-space-lg shadow-sm flex flex-col gap-space-lg"}>
<div className={"flex items-center justify-between gap-space-md flex-wrap"}>
<div>
<span className={"font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant"}>Route Adherence</span>
<h2 className={"font-headline-sm text-headline-sm text-on-surface mt-0.5"}>Stop-by-Stop Schedule</h2>
</div>
<button className={"flex items-center gap-space-xs px-space-md py-space-sm rounded-lg bg-primary-fixed text-on-primary-fixed font-label-lg text-label-lg hover:bg-primary-fixed-dim transition-colors cursor-pointer"} id={"btn-next-stop"} type={"button"}>
<span className={"material-symbols-outlined text-[18px]"}>check_circle</span>
<span>Mark Stop Cleared</span>
</button>
</div>
<div className={"relative flex flex-col gap-space-sm pl-space-sm"} id={"stop-timeline"}>
<div className={"stop-item relative flex items-center justify-between gap-space-md p-space-md rounded-xl bg-surface-container-low"} data-status={"cleared"}>
<div className={"flex items-center gap-space-md min-w-0"}>
<div className={"w-4 h-4 rounded-full bg-primary flex items-center justify-center shrink-0"}>
<span className={"material-symbols-outlined text-on-primary text-[12px]"}>check</span>
</div>
<div className={"min-w-0"}>
<p className={"font-title-md text-title-md text-on-surface truncate"}>Tunis Marine (Terminal)</p>
<p className={"font-body-md text-body-md text-on-surface-variant"}>Sched 08:15 • Actual 08:15</p>
</div>
</div>
<span className={"px-2.5 py-1 rounded-full bg-primary-fixed text-on-primary-fixed font-label-sm text-label-sm shrink-0"}>On Time</span>
</div>
<div className={"stop-item relative flex items-center justify-between gap-space-md p-space-md rounded-xl bg-surface-container-low"} data-status={"cleared"}>
<div className={"flex items-center gap-space-md min-w-0"}>
<div className={"w-4 h-4 rounded-full bg-primary flex items-center justify-center shrink-0"}>
<span className={"material-symbols-outlined text-on-primary text-[12px]"}>check</span>
</div>
<div className={"min-w-0"}>
<p className={"font-title-md text-title-md text-on-surface truncate"}>TGM Bac / Port</p>
<p className={"font-body-md text-body-md text-on-surface-variant"}>Sched 08:22 • Actual 08:23</p>
</div>
</div>
<span className={"px-2.5 py-1 rounded-full bg-primary-fixed text-on-primary-fixed font-label-sm text-label-sm shrink-0"}>+1 min</span>
</div>
<div className={"stop-item relative flex items-center justify-between gap-space-md p-space-md rounded-xl bg-primary text-on-primary shadow-md"} data-status={"current"}>
<div className={"flex items-center gap-space-md min-w-0"}>
<div className={"w-4 h-4 rounded-full bg-tertiary-fixed flex items-center justify-center shrink-0 animate-pulse"}>
<span className={"w-2 h-2 rounded-full bg-tertiary"}></span>
</div>
<div className={"min-w-0"}>
<p className={"font-title-md text-title-md text-on-primary truncate"}>La Goulette Casino</p>
<p className={"font-body-md text-body-md text-on-primary-container"}>Sched 08:31 • ETA 08:31</p>
</div>
</div>
<span className={"px-2.5 py-1 rounded-full bg-tertiary-fixed text-on-tertiary-fixed font-label-sm text-label-sm shrink-0"}>Next Stop</span>
</div>
<div className={"stop-item relative flex items-center justify-between gap-space-md p-space-md rounded-xl bg-surface-container-low"} data-status={"upcoming"}>
<div className={"flex items-center gap-space-md min-w-0"}>
<div className={"w-4 h-4 rounded-full bg-surface-container-highest shrink-0"}></div>
<div className={"min-w-0"}>
<p className={"font-title-md text-title-md text-on-surface truncate"}>Kheireddine</p>
<p className={"font-body-md text-body-md text-on-surface-variant"}>Sched 08:38</p>
</div>
</div>
<span className={"px-2.5 py-1 rounded-full bg-surface-container text-on-surface-variant font-label-sm text-label-sm shrink-0"}>Upcoming</span>
</div>
<div className={"stop-item relative flex items-center justify-between gap-space-md p-space-md rounded-xl bg-surface-container-low"} data-status={"upcoming"}>
<div className={"flex items-center gap-space-md min-w-0"}>
<div className={"w-4 h-4 rounded-full bg-surface-container-highest shrink-0"}></div>
<div className={"min-w-0"}>
<p className={"font-title-md text-title-md text-on-surface truncate"}>Carthage Hannibal</p>
<p className={"font-body-md text-body-md text-on-surface-variant"}>Sched 08:46</p>
</div>
</div>
<span className={"px-2.5 py-1 rounded-full bg-surface-container text-on-surface-variant font-label-sm text-label-sm shrink-0"}>Upcoming</span>
</div>
<div className={"stop-item relative flex items-center justify-between gap-space-md p-space-md rounded-xl bg-surface-container-low"} data-status={"upcoming"}>
<div className={"flex items-center gap-space-md min-w-0"}>
<div className={"w-4 h-4 rounded-full bg-surface-container-highest shrink-0"}></div>
<div className={"min-w-0"}>
<p className={"font-title-md text-title-md text-on-surface truncate"}>La Marsa Plage (Terminus)</p>
<p className={"font-body-md text-body-md text-on-surface-variant"}>Sched 08:57</p>
</div>
</div>
<span className={"px-2.5 py-1 rounded-full bg-surface-container text-on-surface-variant font-label-sm text-label-sm shrink-0"}>Terminus</span>
</div>
</div>
</div>
<div className={"lg:col-span-5 flex flex-col gap-space-lg"}>
<div className={"relative rounded-xl overflow-hidden shadow-sm"}>
<div className={"w-full h-48 bg-cover bg-center"} data-location={"La Goulette, Tunis, Tunisia"} style={{"backgroundImage": "url('https://lh3.googleusercontent.com/aida-public/AB6AXuDFdvoHRnmI9SDCqbM-cEiXLE5kdkhCTLC4NkUlLblWfXFiG19ZS2dOuZOhhpV_84i8CnPWwyI3MYYk91l9y58UHS798mi6-S3Gbwh3x6Az2kQDYsvERN_HtSWQbM0uK4P1PAZrqhwMBDg6AvuPrPRaQtvUkWETGeUxuZdFQ-FZLA_1koFufloNbK4BwVG2M61kJf41IWUW6wbrXpCO2jTOU1IuDME1DDYnzA9XxCQ')"}}></div>
<div className={"absolute bottom-space-sm left-space-sm right-space-sm bg-surface/90 backdrop-blur-md rounded-lg px-space-md py-space-sm flex items-center justify-between shadow-sm"}>
<div className={"flex items-center gap-space-xs min-w-0"}>
<span className={"material-symbols-outlined text-primary text-[18px]"}>my_location</span>
<span className={"font-label-lg text-label-lg text-on-surface truncate"}>Av. Habib Bourguiba, La Goulette</span>
</div>
<span className={"font-label-sm text-label-sm text-primary shrink-0"}>42 km/h</span>
</div>
</div>
<div className={"grid grid-cols-2 gap-space-md"}>
<button className={"flex flex-col items-start justify-between gap-space-md p-space-lg rounded-xl bg-tertiary-fixed text-on-tertiary-fixed shadow-sm hover:shadow-md active:scale-[0.98] transition-all text-left cursor-pointer"} id={"btn-report-delay"} type={"button"}>
<div className={"w-11 h-11 rounded-lg bg-surface-container-lowest flex items-center justify-center text-tertiary"}>
<span className={"material-symbols-outlined text-[24px]"} style={{"fontVariationSettings": "'FILL' 1"}}>schedule</span>
</div>
<div>
<span className={"font-title-md text-title-md block"}>Report Delay</span>
<span className={"font-body-md text-body-md opacity-80 block mt-0.5"}>Traffic or boarding</span>
</div>
</button>
<button className={"flex flex-col items-start justify-between gap-space-md p-space-lg rounded-xl bg-error-container text-on-error-container shadow-sm hover:shadow-md active:scale-[0.98] transition-all text-left cursor-pointer"} id={"btn-report-incident"} type={"button"}>
<div className={"w-11 h-11 rounded-lg bg-surface-container-lowest flex items-center justify-center text-error"}>
<span className={"material-symbols-outlined text-[24px]"} style={{"fontVariationSettings": "'FILL' 1"}}>warning</span>
</div>
<div>
<span className={"font-title-md text-title-md block"}>Report Incident</span>
<span className={"font-body-md text-body-md opacity-80 block mt-0.5"}>Mechanical or safety</span>
</div>
</button>
</div>
<div className={"bg-surface-container-lowest rounded-xl p-space-lg shadow-sm flex flex-col gap-space-md"}>
<div className={"flex items-center justify-between"}>
<span className={"font-title-md text-title-md text-on-surface"}>Driver Notifications</span>
<span className={"px-2.5 py-0.5 rounded-full bg-secondary-fixed text-on-secondary-fixed font-label-sm text-label-sm"}>2 New</span>
</div>
<div className={"flex flex-col gap-space-sm"} id={"notifications-list"}>
<div className={"notification-card p-space-md rounded-xl bg-surface-container-low flex items-start justify-between gap-space-sm"}>
<div className={"flex items-start gap-space-sm min-w-0"}>
<span className={"material-symbols-outlined text-secondary text-[20px] mt-0.5 shrink-0"}>traffic</span>
<div className={"min-w-0"}>
<p className={"font-label-lg text-label-lg text-on-surface"}>Heavy Traffic near Kheireddine</p>
<p className={"font-body-md text-body-md text-on-surface-variant mt-0.5"}>Expect +4 min delay between stops 4 and 5.</p>
</div>
</div>
<button aria-label={"Dismiss notification"} className={"dismiss-notif text-on-surface-variant hover:text-on-surface p-1 cursor-pointer"} type={"button"}>
<span className={"material-symbols-outlined text-[18px]"}>close</span>
</button>
</div>
<div className={"notification-card p-space-md rounded-xl bg-surface-container-low flex items-start justify-between gap-space-sm"}>
<div className={"flex items-start gap-space-sm min-w-0"}>
<span className={"material-symbols-outlined text-primary text-[20px] mt-0.5 shrink-0"}>campaign</span>
<div className={"min-w-0"}>
<p className={"font-label-lg text-label-lg text-on-surface"}>Dispatch: Priority Boarding</p>
<p className={"font-body-md text-body-md text-on-surface-variant mt-0.5"}>University shuttle transfer at Carthage Hannibal.</p>
</div>
</div>
<button aria-label={"Dismiss notification"} className={"dismiss-notif text-on-surface-variant hover:text-on-surface p-1 cursor-pointer"} type={"button"}>
<span className={"material-symbols-outlined text-[18px]"}>close</span>
</button>
</div>
</div>
</div>
</div>
</section>
<div className={"fixed bottom-space-lg right-space-lg z-50 hidden items-center gap-space-sm px-space-lg py-space-md rounded-xl bg-inverse-surface text-inverse-on-surface shadow-xl"} id={"driver-toast"}>
<span className={"material-symbols-outlined text-primary-fixed text-[20px]"}>check_circle</span>
<span className={"font-label-lg text-label-lg"} id={"driver-toast-msg"}>Action recorded</span>
</div>
</div>
</main></div>
    </div>
  );
}
