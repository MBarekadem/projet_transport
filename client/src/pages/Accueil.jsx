import { Link } from 'react-router-dom';
import useLegacy from '../useLegacy';
import logo from '../assets/logo.png';
import bus_tunis from '../assets/bus-tunis.jpg';
import bus_track from '../assets/bus-tracking.jpg';
import bus_ville from '../assets/bus_ville.png';
const script = "\n  function selectBus(line, route, eta, status, stop) {\n    document.getElementById('map-bus-badge').textContent = line;\n    document.getElementById('map-bus-route').textContent = route;\n    document.getElementById('map-bus-eta').textContent = eta;\n    document.getElementById('map-bus-status').textContent = status;\n    document.getElementById('map-bus-stop').textContent = 'Next: ' + stop;\n  }\n";

import { useState } from "react";

const slides = [
  {
    tag: "Transport public intelligent",
    title: "Your City. Your Bus.",
    highlight: "Your Journey.",
    paragraphs: [
      "Découvrez une nouvelle façon de vous déplacer grâce à une plateforme intelligente dédiée au transport public par bus.",
      "Profitez d’un réseau connecté, des informations en temps réel et d’un service plus proche de vous."
    ],
    image: bus_tunis,
    imageAlt: "Bus Kar_Win ?  dans une ville tunisienne",
    caption: "Kar_Win ?  • Votre mobilité simplifiée"

  },
  {
    tag: "Suivi en temps réel",
    title: "Stay Connected.",
    highlight: "Travel Smarter.",
    paragraphs: [
      "Suivez la position des bus en temps réel et consultez les informations essentielles de votre ligne.",
      "Anticipez vos déplacements et réduisez le temps d'attente grâce à une mobilité plus intelligente."
    ],
    image: bus_track,
    imageAlt: "Suivi d'un bus en temps réel",
    caption: "Kar_Win ?  • Le bus à portée de main"
  },
  {
    tag: "Mobilité pour tous",
    title: "Move Together.",
    highlight: "Move Forward.",
    paragraphs: [
      "Kar_Win ?  rapproche les voyageurs de leur destination grâce à un accès simple aux services du transport public.",
      "Construisons ensemble une ville plus connectée, plus accessible et plus respectueuse de l'environnement."
    ],
    image: bus_ville,
    imageAlt: "Transport public dans une ville",
    caption: "Kar_Win ?  • Une ville plus verte"
  }
];

const HeroCarousel = () => {
  const [active, setActive] = useState(0);

  const slide = slides[active];

  const nextSlide = () => {
    setActive((prev) => (prev + 1) % slides.length);
  };

  const prevSlide = () => {
    setActive((prev) => (prev - 1 + slides.length) % slides.length);
  };

  return (
<section
  className="relative overflow-hidden py-12 lg:py-20"
  style={{
    background: slide.background,
    transition: "background 0.8s ease-in-out",
  }}
>
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-secondary/10 pointer-events-none" />

      <div className="relative z-10 max-w-7xl mx-auto px-margin">

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">

          {/* Texte */}
          <div className="lg:col-span-5 flex flex-col gap-6">

            <div className="inline-flex items-center gap-2 w-fit px-4 py-2 rounded-full bg-primary/10 text-primary">
              <span className="material-symbols-outlined text-lg">
                eco
              </span>
              <span className="font-label-md">
                {slide.tag}
              </span>
            </div>

            <div>
              <h1 className="font-display-lg text-display-lg text-on-surface">
                {slide.title}
                <span className="block text-primary">
                  {slide.highlight}
                </span>
              </h1>
            </div>

            <div className="space-y-4">
              {slide.paragraphs.map((paragraph, index) => (
                <p
                  key={index}
                  className="font-body-lg text-body-lg text-on-surface-variant max-w-xl"
                >
                  {paragraph}
                </p>
              ))}
            </div>

            {/* Points forts */}
            <div className="grid grid-cols-3 gap-3 pt-5">

              <div>
                <span className="material-symbols-outlined text-primary text-3xl">
                  schedule
                </span>
                <h3 className="font-semibold text-on-surface mt-2">
                  Temps réel
                </h3>
                <p className="text-sm text-on-surface-variant mt-1">
                  Suivez vos bus en direct
                </p>
              </div>

              <div>
                <span className="material-symbols-outlined text-primary text-3xl">
                  verified_user
                </span>
                <h3 className="font-semibold text-on-surface mt-2">
                  Voyage sécurisé
                </h3>
                <p className="text-sm text-on-surface-variant mt-1">
                  Un transport fiable
                </p>
              </div>

              <div>
                <span className="material-symbols-outlined text-primary text-3xl">
                  energy_savings_leaf
                </span>
                <h3 className="font-semibold text-on-surface mt-2">
                  Ville plus verte
                </h3>
                <p className="text-sm text-on-surface-variant mt-1">
                  Réduisons notre empreinte
                </p>
              </div>

            </div>

          </div>

          {/* Image du carrousel */}
          <div className="lg:col-span-7 relative">

            <div className="relative overflow-hidden rounded-3xl shadow-xl bg-surface-container-lowest">

              <img
                key={slide.image}
                src={slide.image}
                alt={slide.imageAlt}
                className="w-full h-[350px] lg:h-[510px] object-cover transition-opacity duration-500"
              />

              {/* Dégradé */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />

              {/* Légende */}
              <div className="absolute bottom-8 left-8 right-8 text-white">
                <p className="text-lg font-semibold">
                  {slide.caption}
                </p>
              </div>

              {/* Bouton précédent */}
              <button
                onClick={prevSlide}
                type="button"
                aria-label="Diapositive précédente"
                className="absolute left-4 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white text-primary shadow-lg flex items-center justify-center hover:scale-110 transition"
              >
                <span className="material-symbols-outlined">
                  chevron_left
                </span>
              </button>

              {/* Bouton suivant */}
              <button
                onClick={nextSlide}
                type="button"
                aria-label="Diapositive suivante"
                className="absolute right-4 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white text-primary shadow-lg flex items-center justify-center hover:scale-110 transition"
              >
                <span className="material-symbols-outlined">
                  chevron_right
                </span>
              </button>

              {/* Indicateurs */}
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">

                {slides.map((item, index) => (
                  <button
                    key={item.tag}
                    type="button"
                    onClick={() => setActive(index)}
                    aria-label={`Afficher la diapositive ${index + 1}`}
                    className={`h-2.5 rounded-full transition-all ${
                      active === index
                        ? "w-8 bg-primary"
                        : "w-2.5 bg-white/80"
                    }`}
                  />
                ))}

              </div>

            </div>

          </div>

        </div>
      </div>
    </section>
  );
}

export default function Accueil() {
  useLegacy(script);
  return (
    <div className={"bg-surface font-body-md text-body-md text-on-surface min-h-screen"}>

<header className={"fixed top-0 w-full z-50 bg-surface/80 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)]"}>
<div className={"h-20 max-w-7xl mx-auto px-margin flex items-center justify-between gap-gutter"}>
  <a href="accueil.jsx">   <div className={"flex items-center gap-space-sm"}>
    <img alt={"Smart Kar_Win ?  Logo"} className={"h-12 w-25 object-contain"} src={logo} />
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
<HeroCarousel ></HeroCarousel>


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
<p className={"font-body-lg text-body-lg text-on-surface-variant mb-space-lg"}>{"\n            Purchase your bus ticket online in seconds without prior seat reservation. Simply scan your QR code upon boarding any Smart Kar_Win ?  vehicle.\n          "}</p>
<a className={"inline-flex items-center gap-space-sm bg-primary text-on-primary hover:bg-primary-container font-label-lg text-label-lg py-3 px-6 rounded-lg transition-colors"} data-path={"digital-tickets"} href={"#"}>
<span className={"material-symbols-outlined text-[18px]"}>qr_code_2</span>
<span>Buy Digital Ticket</span>
</a>
</div>
<div className={"lg:col-span-6 flex justify-center"}>
<div className={"w-full max-w-md bg-primary text-on-primary rounded-xl p-space-lg shadow-xl"}>
<div className={"flex items-center justify-between mb-space-md"}>
<span className={"font-headline-sm text-headline-sm"}>Smart Kar_Win ? </span>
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
<span className={"font-headline-sm text-headline-sm text-primary"}>Smart Kar_Win ? </span></div><p className={"font-body-md text-body-md text-on-surface-variant"}>Official urban public bus mobility platform serving Greater Tunis and regional Tunisian transit corridors.</p></div><div><h4 className={"font-title-md text-title-md text-on-surface mb-space-sm"}>Transit Network</h4><ul className={"space-y-space-xs"}><li><a className={"font-body-md text-body-md text-on-surface-variant hover:text-on-surface transition-colors"} data-path={"live-map"} href={"#"}>Live Bus Map</a></li><li><a className={"font-body-md text-body-md text-on-surface-variant hover:text-on-surface transition-colors"} data-path={"lines-and-timetables"} href={"#"}>Lines & Timetables</a></li><li><a className={"font-body-md text-body-md text-on-surface-variant hover:text-on-surface transition-colors"} data-path={"journey-planner"} href={"#"}>Journey Planner</a></li><li><a className={"font-body-md text-body-md text-on-surface-variant hover:text-on-surface transition-colors"} data-path={"digital-tickets"} href={"#"}>Digital Tickets</a></li></ul></div><div><h4 className={"font-title-md text-title-md text-on-surface mb-space-sm"}>Tunisian Transit Authority</h4><p className={"font-body-md text-body-md text-on-surface-variant"}>33 Avenue du Japon, Montplaisir, 1073 Tunis</p><p className={"font-body-md text-body-md text-on-surface-variant mt-space-xs"}>Helpline: +216 71 904 888</p><p className={"font-body-md text-body-md text-on-surface-variant mt-space-xs"}>contact@tunmove.tn</p></div></div><div className={"max-w-7xl mx-auto px-margin mt-space-lg pt-space-md text-center font-label-sm text-label-sm text-on-surface-variant"}>© 2025 Smart Kar_Win ? . Tunisian Public Transit Authority.</div></footer>
    </div>
  );
}
