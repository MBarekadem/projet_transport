import { Link } from 'react-router-dom';
import useLegacy from '../useLegacy';
import logo from '../assets/logo.png';
const script = "\n    (function () {\n      let selectedPrice = 1.200;\n      let selectedName = \"Single Ride Ticket\";\n      let qty = 1;\n\n      const ticketCards = document.querySelectorAll('.ticket-card');\n      const qtyDisplay = document.getElementById('qty-display');\n      const ctaLabel = document.getElementById('cta-label');\n      const previewName = document.getElementById('preview-name');\n      const previewLine = document.getElementById('preview-line');\n      const lineSelect = document.getElementById('line-select');\n      const payPills = document.querySelectorAll('.pay-pill');\n      const roleBtns = document.querySelectorAll('.role-btn');\n\n      function updateUI() {\n        const total = (selectedPrice * qty).toFixed(3);\n        qtyDisplay.textContent = qty === 1 ? '1 Passenger' : qty + ' Passengers';\n        ctaLabel.textContent = 'Purchase Instant Ticket — ' + total + ' TND';\n        previewName.textContent = selectedName;\n        previewLine.textContent = lineSelect.value;\n      }\n\n      ticketCards.forEach(card => {\n        card.addEventListener('click', () => {\n          ticketCards.forEach(c => {\n            c.classList.remove('bg-surface-container-lowest', 'border-primary');\n            c.classList.add('bg-surface-container-low', 'border-transparent');\n          });\n          card.classList.remove('bg-surface-container-low', 'border-transparent');\n          card.classList.add('bg-surface-container-lowest', 'border-primary');\n          selectedPrice = parseFloat(card.dataset.price);\n          selectedName = card.dataset.name;\n          updateUI();\n        });\n      });\n\n      document.getElementById('qty-minus').addEventListener('click', () => {\n        if (qty > 1) {\n          qty--;\n          updateUI();\n        }\n      });\n\n      document.getElementById('qty-plus').addEventListener('click', () => {\n        if (qty < 10) {\n          qty++;\n          updateUI();\n        }\n      });\n\n      lineSelect.addEventListener('change', updateUI);\n\n      payPills.forEach(pill => {\n        pill.addEventListener('click', () => {\n          payPills.forEach(p => {\n            p.classList.remove('bg-primary', 'text-on-primary');\n            p.classList.add('bg-surface-container-low', 'text-on-surface-variant');\n          });\n          pill.classList.remove('bg-surface-container-low', 'text-on-surface-variant');\n          pill.classList.add('bg-primary', 'text-on-primary');\n        });\n      });\n\n      roleBtns.forEach(btn => {\n        btn.addEventListener('click', () => {\n          roleBtns.forEach(b => {\n            b.classList.remove('bg-primary', 'text-on-primary');\n            b.classList.add('text-on-surface-variant');\n          });\n          btn.classList.remove('text-on-surface-variant');\n          btn.classList.add('bg-primary', 'text-on-primary');\n        });\n      });\n    })();\n  ";

export default function Billets() {
  useLegacy(script);
  return (
    <div className={"bg-surface text-on-surface font-body-md antialiased min-h-screen flex flex-col min-h-screen"}>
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

<main className={"flex-1 w-full max-w-7xl mx-auto px-6 py-10"}>
<section className={"mb-10 max-w-3xl"}>
<div className={"inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary-fixed text-on-primary-fixed text-label-sm font-label-sm mb-4"}>
<span className={"material-symbols-outlined text-[16px]"}>qr_code_2</span>
<span>Contactless Tunisian Transit</span>
</div>
<h1 className={"font-headline-lg text-headline-lg text-on-surface mb-3"}>Digital Tickets & Smart Passes</h1>
<p className={"font-body-lg text-body-lg text-on-surface-variant"}>Purchase contactless QR tickets online in seconds—no prior seat reservation required.</p>
</section>
<div className={"grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"}>
<div className={"lg:col-span-7 space-y-8"}>
<div>
<div className={"flex items-center justify-between mb-4"}>
<h2 className={"font-title-lg text-title-lg text-on-surface"}>1. Select Ticket or Pass</h2>
<span className={"font-label-sm text-label-sm text-on-surface-variant"}>Prices in Tunisian Dinar (TND)</span>
</div>
<div className={"grid grid-cols-1 sm:grid-cols-2 gap-4"} id={"ticket-catalog"}>
<button className={"ticket-card text-left p-5 rounded-xl bg-surface-container-lowest border-2 border-primary ambient-shadow transition-all duration-200 flex flex-col justify-between gap-4"} data-name={"Single Ride Ticket"} data-price={"1.200"} data-validity={"Valid for 90 minutes"} type={"button"}>
<div className={"flex items-start justify-between w-full"}>
<div className={"p-2.5 rounded-lg bg-primary-fixed text-on-primary-fixed"}>
<span className={"material-symbols-outlined"}>confirmation_number</span>
</div>
<span className={"font-title-lg text-title-lg text-primary"}>1.200 TND</span>
</div>
<div>
<h3 className={"font-title-md text-title-md text-on-surface mb-1"}>Single Ride Ticket</h3>
<p className={"font-body-md text-body-md text-on-surface-variant"}>Valid for 90 minutes on any urban corridor.</p>
</div>
</button>
<button className={"ticket-card text-left p-5 rounded-xl bg-surface-container-low border-2 border-transparent hover:bg-surface-container-lowest ambient-shadow transition-all duration-200 flex flex-col justify-between gap-4"} data-name={"Day Explorer Pass"} data-price={"4.500"} data-validity={"Unlimited rides for 24 hours"} type={"button"}>
<div className={"flex items-start justify-between w-full"}>
<div className={"p-2.5 rounded-lg bg-surface-container-high text-on-surface"}>
<span className={"material-symbols-outlined"}>wb_sunny</span>
</div>
<span className={"font-title-lg text-title-lg text-primary"}>4.500 TND</span>
</div>
<div>
<h3 className={"font-title-md text-title-md text-on-surface mb-1"}>Day Explorer Pass</h3>
<p className={"font-body-md text-body-md text-on-surface-variant"}>Unlimited rides for 24 hours across Greater Tunis.</p>
</div>
</button>
<button className={"ticket-card text-left p-5 rounded-xl bg-surface-container-low border-2 border-transparent hover:bg-surface-container-lowest ambient-shadow transition-all duration-200 flex flex-col justify-between gap-4"} data-name={"Weekly Commuter Pass"} data-price={"18.000"} data-validity={"7 days unlimited, Zones 1–3"} type={"button"}>
<div className={"flex items-start justify-between w-full"}>
<div className={"p-2.5 rounded-lg bg-surface-container-high text-on-surface"}>
<span className={"material-symbols-outlined"}>date_range</span>
</div>
<span className={"font-title-lg text-title-lg text-primary"}>18.000 TND</span>
</div>
<div>
<h3 className={"font-title-md text-title-md text-on-surface mb-1"}>Weekly Commuter Pass</h3>
<p className={"font-body-md text-body-md text-on-surface-variant"}>7 days unlimited, Zones 1–3.</p>
</div>
</button>
<button className={"ticket-card text-left p-5 rounded-xl bg-surface-container-low border-2 border-transparent hover:bg-surface-container-lowest ambient-shadow transition-all duration-200 flex flex-col justify-between gap-4"} data-name={"Monthly TUN_PASS"} data-price={"55.000"} data-validity={"30 days unlimited + priority"} type={"button"}>
<div className={"flex items-start justify-between w-full"}>
<div className={"p-2.5 rounded-lg bg-secondary-fixed text-on-secondary-fixed"}>
<span className={"material-symbols-outlined"}>workspace_premium</span>
</div>
<span className={"font-title-lg text-title-lg text-primary"}>55.000 TND</span>
</div>
<div>
<div className={"flex items-center gap-2 mb-1"}>
<h3 className={"font-title-md text-title-md text-on-surface"}>Monthly TUN_PASS</h3>
<span className={"px-2 py-0.5 rounded-full bg-secondary-container text-on-secondary-container text-label-sm font-label-sm"}>Best Value</span>
</div>
<p className={"font-body-md text-body-md text-on-surface-variant"}>30 days unlimited + priority boarding alerts.</p>
</div>
</button>
</div>
</div>
<div className={"p-6 rounded-xl bg-surface-container-lowest ambient-shadow space-y-6"}>
<h2 className={"font-title-lg text-title-lg text-on-surface"}>2. Quick Configuration</h2>
<div className={"grid grid-cols-1 sm:grid-cols-2 gap-4"}>
<div>
<label className={"block font-label-lg text-label-lg text-on-surface-variant mb-2"} htmlFor={"line-select"}>Line & Zone</label>
<select className={"w-full rounded-lg bg-surface-container-low border border-outline-variant text-on-surface font-body-md text-body-md px-3.5 py-2.5 focus:border-primary focus:ring-primary"} id={"line-select"}>
<option value={"Line 28A • Zone 1"}>Line 28A • Zone 1–2</option>
<option value={"Line 10B • Zone 1"}>Line 10B • Zone 1 (Medina)</option>
<option value={"Line 35 • Zone 1–3"}>Line 35 • Zone 1–3 (La Marsa)</option>
<option value={"Line 514 • Zone 2"}>Line 514 • Zone 2 (Ariana)</option>
</select>
</div>
<div>
<label className={"block font-label-lg text-label-lg text-on-surface-variant mb-2"}>Quantity</label>
<div className={"flex items-center justify-between rounded-lg bg-surface-container-low border border-outline-variant px-3 py-1.5"}>
<button className={"w-8 h-8 rounded-lg flex items-center justify-center text-primary hover:bg-surface-container-high transition-colors"} id={"qty-minus"} type={"button"}>
<span className={"material-symbols-outlined text-[20px]"}>remove</span>
</button>
<span className={"font-title-md text-title-md text-on-surface"} id={"qty-display"}>1 Passenger</span>
<button className={"w-8 h-8 rounded-lg flex items-center justify-center text-primary hover:bg-surface-container-high transition-colors"} id={"qty-plus"} type={"button"}>
<span className={"material-symbols-outlined text-[20px]"}>add</span>
</button>
</div>
</div>
</div>
<div>
<label className={"block font-label-lg text-label-lg text-on-surface-variant mb-2"}>Payment Method</label>
<div className={"flex flex-wrap gap-2.5"} id={"payment-methods"}>
<button className={"pay-pill px-4 py-2 rounded-full text-label-lg font-label-lg bg-primary text-on-primary transition-all duration-200 flex items-center gap-2"} type={"button"}>
<span className={"material-symbols-outlined text-[18px]"}>credit_card</span>
<span>e-Dinar / Tunisian Bank Card</span>
</button>
<button className={"pay-pill px-4 py-2 rounded-full text-label-lg font-label-lg bg-surface-container-low text-on-surface-variant hover:bg-surface-container-high transition-all duration-200 flex items-center gap-2"} type={"button"}>
<span className={"material-symbols-outlined text-[18px]"}>account_balance_wallet</span>
<span>Mobile Wallet</span>
</button>
<button className={"pay-pill px-4 py-2 rounded-full text-label-lg font-label-lg bg-surface-container-low text-on-surface-variant hover:bg-surface-container-high transition-all duration-200 flex items-center gap-2"} type={"button"}>
<span className={"material-symbols-outlined text-[18px]"}>bolt</span>
<span>Flouci</span>
</button>
</div>
</div>
<button className={"w-full py-3.5 px-6 rounded-lg bg-primary text-on-primary font-title-md text-title-md hover:bg-primary-container transition-all duration-200 active:scale-[0.99] flex items-center justify-center gap-2.5 shadow-sm"} id={"purchase-cta"} type={"button"}>
<span className={"material-symbols-outlined"}>qr_code_scanner</span>
<span id={"cta-label"}>Purchase Instant Ticket — 1.200 TND</span>
</button>
</div>
</div>
<div className={"lg:col-span-5 space-y-6"}>
<div className={"rounded-xl bg-primary text-on-primary overflow-hidden ambient-shadow"}>
<div className={"px-6 py-5 bg-primary-container flex items-center justify-between"}>
<div className={"flex items-center gap-2"}>
<span className={"w-2.5 h-2.5 rounded-full bg-on-tertiary-container animate-pulse"}></span>
<span className={"font-label-lg text-label-lg text-on-primary"}>Smart TUN_MOVE • Valid Ticket</span>
</div>
<span className={"font-label-sm text-label-sm px-2.5 py-1 rounded-full bg-primary text-inverse-primary"}>#TM-2025-8841</span>
</div>
<div className={"p-6 space-y-6"}>
<div className={"flex items-start justify-between"}>
<div>
<p className={"font-label-sm text-label-sm text-on-primary-container uppercase tracking-wider"}>Pass Type</p>
<h3 className={"font-headline-sm text-headline-sm text-on-primary mt-0.5"} id={"preview-name"}>Single Ride Ticket</h3>
<p className={"font-body-md text-body-md text-primary-fixed mt-1"} id={"preview-line"}>Line 28A • Zone 1</p>
</div>
<div className={"text-right"}>
<p className={"font-label-sm text-label-sm text-on-primary-container"}>Purchase Date</p>
<p className={"font-body-md text-body-md text-on-primary mt-0.5"}>Today, 14:32</p>
</div>
</div>
<div className={"relative flex items-center"}>
<div className={"w-full border-t border-dashed border-on-primary-container opacity-40"}></div>
</div>
<div className={"bg-surface-container-lowest text-on-surface rounded-xl p-5 flex flex-col items-center justify-center text-center"}>
<div className={"w-44 h-44 bg-surface-container-lowest p-2 rounded-lg flex items-center justify-center border border-outline-variant"}>
<span className={"material-symbols-outlined text-primary"} style={{"fontSize": "148px"}}>qr_code_2</span>
</div>
<p className={"font-label-lg text-label-lg text-primary mt-3 flex items-center gap-1.5"}>
<span className={"material-symbols-outlined text-[18px]"}>sensors</span>
<span>Scan at onboard validator</span>
</p>
</div>
<div className={"grid grid-cols-2 gap-3 pt-1"}>
<button className={"py-2.5 px-4 rounded-lg bg-primary-container text-on-primary font-label-lg text-label-lg hover:bg-surface-tint transition-colors flex items-center justify-center gap-2"} type={"button"}>
<span className={"material-symbols-outlined text-[18px]"}>picture_as_pdf</span>
<span>Download PDF</span>
</button>
<button className={"py-2.5 px-4 rounded-lg bg-surface text-primary font-label-lg text-label-lg hover:bg-primary-fixed transition-colors flex items-center justify-center gap-2"} type={"button"}>
<span className={"material-symbols-outlined text-[18px]"}>wallet</span>
<span>Add to Wallet</span>
</button>
</div>
</div>
</div>
<div className={"p-5 rounded-xl bg-surface-container-low ambient-shadow"}>
<h3 className={"font-title-md text-title-md text-on-surface mb-4"}>How It Works</h3>
<div className={"grid grid-cols-3 gap-3"}>
<div className={"flex flex-col items-center text-center p-3 rounded-lg bg-surface-container-lowest"}>
<span className={"w-7 h-7 rounded-full bg-primary text-on-primary font-label-sm text-label-sm flex items-center justify-center mb-2"}>1</span>
<span className={"font-label-lg text-label-lg text-on-surface"}>Choose Pass</span>
</div>
<div className={"flex flex-col items-center text-center p-3 rounded-lg bg-surface-container-lowest"}>
<span className={"w-7 h-7 rounded-full bg-primary text-on-primary font-label-sm text-label-sm flex items-center justify-center mb-2"}>2</span>
<span className={"font-label-lg text-label-lg text-on-surface"}>Pay Securely</span>
</div>
<div className={"flex flex-col items-center text-center p-3 rounded-lg bg-surface-container-lowest"}>
<span className={"w-7 h-7 rounded-full bg-primary text-on-primary font-label-sm text-label-sm flex items-center justify-center mb-2"}>3</span>
<span className={"font-label-lg text-label-lg text-on-surface"}>Scan QR Onboard</span>
</div>
</div>
</div>
</div>
</div>
</main>
<footer className={"w-full bg-surface-container-low dark:bg-inverse-surface mt-16"}>
<div className={"flex flex-col md:flex-row justify-between items-center w-full max-w-7xl mx-auto px-6 py-8 gap-4"}>
<div className={"flex flex-col sm:flex-row items-center gap-3"}>
<span className={"text-title-lg font-title-lg text-primary dark:text-inverse-primary"}>Smart TUN_MOVE</span>
<span className={"text-body-md font-body-md text-on-surface-variant dark:text-surface-variant"}>© 2025 Smart TUN_MOVE. All rights reserved.</span>
</div>
<div className={"flex flex-wrap items-center gap-6"}>
<a className={"text-label-sm font-label-sm text-on-surface-variant dark:text-surface-variant hover:text-primary dark:hover:text-inverse-primary transition-colors duration-200"} href={"#"}>Privacy Policy</a>
<a className={"text-label-sm font-label-sm text-on-surface-variant dark:text-surface-variant hover:text-primary dark:hover:text-inverse-primary transition-colors duration-200"} href={"#"}>Terms of Service</a>
<a className={"text-label-sm font-label-sm text-on-surface-variant dark:text-surface-variant hover:text-primary dark:hover:text-inverse-primary transition-colors duration-200"} href={"#"}>Accessibility</a>
<a className={"text-label-sm font-label-sm text-on-surface-variant dark:text-surface-variant hover:text-primary dark:hover:text-inverse-primary transition-colors duration-200"} href={"#"}>Support</a>
</div>
</div>
</footer>

    </div>
  );
}
