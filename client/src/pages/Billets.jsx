
import { useState } from "react";
import { Link } from "react-router-dom";
import logo from "../assets/logo.png";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

const tickets = [
  {
    type: "single",
    name: "Single Ride Ticket",
    price: 1.2,
    displayPrice: "1.200",
    validity: "Valid for 90 minutes",
    description: "Valid for 90 minutes on any urban corridor.",
    icon: "confirmation_number",
  },
  {
    type: "day",
    name: "Day Explorer Pass",
    price: 4.5,
    displayPrice: "4.500",
    validity: "Unlimited rides for 24 hours",
    description: "Unlimited rides for 24 hours across Greater Tunis.",
    icon: "wb_sunny",
  },
  {
    type: "weekly",
    name: "Weekly Commuter Pass",
    price: 18,
    displayPrice: "18.000",
    validity: "7 days unlimited, Zones 1–3",
    description: "7 days unlimited, Zones 1–3.",
    icon: "date_range",
  },
  {
    type: "monthly",
    name: "Monthly TUN_PASS",
    price: 55,
    displayPrice: "55.000",
    validity: "30 days unlimited + priority",
    description: "30 days unlimited + priority boarding alerts.",
    icon: "workspace_premium",
  },
];

const lines = [
  "Line 28A • Zone 1",
  "Line 10B • Zone 1 (Medina)",
  "Line 35 • Zone 1–3 (La Marsa)",
  "Line 514 • Zone 2 (Ariana)",
];

export default function Billets() {
  const [selectedTicket, setSelectedTicket] = useState(tickets[0]);
  const [quantity, setQuantity] = useState(1);
  const [selectedLine, setSelectedLine] = useState(lines[0]);
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const total = selectedTicket.price * quantity;

  const formatPrice = (price) => price.toFixed(3);

  const handleQuantity = (operation) => {
    setQuantity((current) => {
      if (operation === "minus") return Math.max(1, current - 1);
      return Math.min(10, current + 1);
    });
  };

  const handlePurchase = async () => {
    setError("");

    if (!selectedTicket || !selectedLine) {
      setError("Veuillez sélectionner un billet et une ligne.");
      return;
    }

    if (quantity < 1 || quantity > 10) {
      setError("La quantité doit être comprise entre 1 et 10.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        `${API_URL}/api/payments/create-checkout-session`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            ticketType: selectedTicket.type,
            quantity,
            line: selectedLine,
            email: email.trim() || undefined,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Impossible de créer la session de paiement."
        );
      }

      if (!data.url) {
        throw new Error("L'URL de paiement Stripe est introuvable.");
      }

      // Redirection vers la page sécurisée Stripe Checkout
      window.location.assign(data.url);
    } catch (err) {
      console.error("Stripe checkout error:", err);
      setError(
        err.message ||
          "Une erreur est survenue pendant la création du paiement."
      );
      setLoading(false);
    }
  };

  return (
    <div className="bg-surface text-on-surface font-body-md antialiased min-h-screen flex flex-col">
      {/* HEADER */}
      <header className="fixed top-0 w-full z-50 bg-surface/80 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)]">
        <div className="h-20 max-w-7xl mx-auto px-margin flex items-center justify-between gap-gutter">
          <Link to="/" className="flex items-center gap-space-sm">
            <img
              alt="Smart TUN_MOVE Logo"
              className="h-12 w-25 object-contain"
              src={logo}
            />
            <span className="font-headline-sm text-headline-sm text-primary tracking-tight">
              Kari Win ?
            </span>
          </Link>

          <nav className="hidden lg:flex items-center gap-space-lg">
            <Link
              className="font-label-lg text-label-lg text-on-surface-variant hover:text-on-surface transition-colors"
              to="/"
            >
              Home
            </Link>

            <Link
              className="font-label-lg text-label-lg text-on-surface-variant hover:text-on-surface transition-colors"
              to="/map"
            >
              Live Map
            </Link>

            <Link
              className="font-label-lg text-label-lg text-on-surface-variant hover:text-on-surface transition-colors"
              to="/lines"
            >
              Lines & Timetables
            </Link>

            <Link
              className="font-label-lg bg-primary-fixed text-on-primary-fixed rounded-lg px-3 py-1.5"
              to="/ticker"
            >
              Digital Tickets
            </Link>
          </nav>

          <div className="flex items-center gap-space-sm">
            <Link
              className="font-label-lg text-label-lg bg-primary text-on-primary hover:bg-primary-container hover:text-on-primary-container px-space-md py-space-sm rounded-lg transition-colors"
              to="/sign_in"
            >
              Login
            </Link>
          </div>
        </div>
      </header>

      {/* MAIN */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-6 py-10 mt-20">
        <section className="mb-10 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary-fixed text-on-primary-fixed text-label-sm font-label-sm mb-4">
            <span className="material-symbols-outlined text-[16px]">
              qr_code_2
            </span>
            <span>Contactless Tunisian Transit</span>
          </div>

          <h1 className="font-headline-lg text-headline-lg text-on-surface mb-3">
            Digital Tickets & Smart Passes
          </h1>

          <p className="font-body-lg text-body-lg text-on-surface-variant">
            Purchase contactless QR tickets online in seconds—no prior seat
            reservation required.
          </p>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT COLUMN */}
          <div className="lg:col-span-7 space-y-8">
            {/* TICKET CATALOG */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-title-lg text-title-lg text-on-surface">
                  1. Select Ticket or Pass
                </h2>

                <span className="font-label-sm text-label-sm text-on-surface-variant">
                  Prices in Tunisian Dinar (TND)
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {tickets.map((ticket) => {
                  const isSelected = selectedTicket.type === ticket.type;

                  return (
                    <button
                      key={ticket.type}
                      type="button"
                      onClick={() => {
                        setSelectedTicket(ticket);
                        setError("");
                      }}
                      className={`text-left p-5 rounded-xl border-2 transition-all duration-200 flex flex-col justify-between gap-4 ambient-shadow ${
                        isSelected
                          ? "bg-surface-container-lowest border-primary"
                          : "bg-surface-container-low border-transparent hover:bg-surface-container-lowest"
                      }`}
                    >
                      <div className="flex items-start justify-between w-full">
                        <div
                          className={`p-2.5 rounded-lg ${
                            isSelected
                              ? "bg-primary-fixed text-on-primary-fixed"
                              : "bg-surface-container-high text-on-surface"
                          }`}
                        >
                          <span className="material-symbols-outlined">
                            {ticket.icon}
                          </span>
                        </div>

                        <span className="font-title-lg text-title-lg text-primary">
                          {ticket.displayPrice} TND
                        </span>
                      </div>

                      <div>
                        <div className="flex items-center gap-2 mb-1 flex-wrap">
                          <h3 className="font-title-md text-title-md text-on-surface">
                            {ticket.name}
                          </h3>

                          {ticket.type === "monthly" && (
                            <span className="px-2 py-0.5 rounded-full bg-secondary-container text-on-secondary-container text-label-sm font-label-sm">
                              Best Value
                            </span>
                          )}
                        </div>

                        <p className="font-body-md text-body-md text-on-surface-variant">
                          {ticket.description}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* CONFIGURATION */}
            <div className="p-6 rounded-xl bg-surface-container-lowest ambient-shadow space-y-6">
              <h2 className="font-title-lg text-title-lg text-on-surface">
                2. Quick Configuration
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* LINE */}
                <div>
                  <label
                    className="block font-label-lg text-label-lg text-on-surface-variant mb-2"
                    htmlFor="line-select"
                  >
                    Line & Zone
                  </label>

                  <select
                    id="line-select"
                    value={selectedLine}
                    onChange={(e) => setSelectedLine(e.target.value)}
                    className="w-full rounded-lg bg-surface-container-low border border-outline-variant text-on-surface font-body-md text-body-md px-3.5 py-2.5 focus:border-primary focus:ring-primary"
                  >
                    {lines.map((line) => (
                      <option key={line} value={line}>
                        {line}
                      </option>
                    ))}
                  </select>
                </div>

                {/* QUANTITY */}
                <div>
                  <label className="block font-label-lg text-label-lg text-on-surface-variant mb-2">
                    Quantity
                  </label>

                  <div className="flex items-center justify-between rounded-lg bg-surface-container-low border border-outline-variant px-3 py-1.5">
                    <button
                      type="button"
                      onClick={() => handleQuantity("minus")}
                      disabled={quantity <= 1 || loading}
                      className="w-8 h-8 rounded-lg flex items-center justify-center text-primary hover:bg-surface-container-high transition-colors disabled:opacity-40"
                    >
                      <span className="material-symbols-outlined text-[20px]">
                        remove
                      </span>
                    </button>

                    <span className="font-title-md text-title-md text-on-surface">
                      {quantity} {quantity === 1 ? "Passenger" : "Passengers"}
                    </span>

                    <button
                      type="button"
                      onClick={() => handleQuantity("plus")}
                      disabled={quantity >= 10 || loading}
                      className="w-8 h-8 rounded-lg flex items-center justify-center text-primary hover:bg-surface-container-high transition-colors disabled:opacity-40"
                    >
                      <span className="material-symbols-outlined text-[20px]">
                        add
                      </span>
                    </button>
                  </div>
                </div>
              </div>

              {/* EMAIL */}
              <div>
                <label
                  htmlFor="customer-email"
                  className="block font-label-lg text-label-lg text-on-surface-variant mb-2"
                >
                  Email address (optional)
                </label>

                <input
                  id="customer-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="example@email.com"
                  className="w-full rounded-lg bg-surface-container-low border border-outline-variant text-on-surface font-body-md px-3.5 py-2.5 focus:border-primary focus:ring-primary"
                />

                <p className="text-xs text-on-surface-variant mt-1">
                  You can provide your email to associate it with the payment.
                </p>
              </div>

              {/* PAYMENT METHOD */}
              <div>
                <label className="block font-label-lg text-label-lg text-on-surface-variant mb-2">
                  Payment Method
                </label>

                <div className="flex flex-wrap gap-2.5">
                  <div className="px-4 py-2 rounded-full text-label-lg font-label-lg bg-primary text-on-primary flex items-center gap-2">
                    <span className="material-symbols-outlined text-[18px]">
                      credit_card
                    </span>
                    <span>Stripe – Test Card</span>
                  </div>
                </div>

                <p className="text-xs text-on-surface-variant mt-2">
                  Secure test payment. You will be redirected to Stripe
                  Checkout.
                </p>
              </div>

              {/* TOTAL */}
              <div className="flex items-center justify-between border-t border-outline-variant pt-4">
                <span className="font-label-lg text-on-surface-variant">
                  Total amount
                </span>

                <span className="font-title-lg text-primary">
                  {total.toFixed(2)}  TND
                </span>
              </div>

              {/* ERROR */}
              {error && (
                <div className="p-3 rounded-lg bg-red-100 text-red-700 text-sm">
                  {error}
                </div>
              )}

              {/* PURCHASE BUTTON */}
              <button
                type="button"
                onClick={handlePurchase}
                disabled={loading}
                className="w-full py-3.5 px-6 rounded-lg bg-primary text-on-primary font-title-md text-title-md hover:bg-primary-container transition-all duration-200 active:scale-[0.99] flex items-center justify-center gap-2.5 shadow-sm disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <span className="material-symbols-outlined animate-spin">
                      progress_activity
                    </span>
                    <span>Redirecting to Stripe...</span>
                  </>
                ) : (
                  <>
                    <span className="material-symbols-outlined">
                      qr_code_scanner
                    </span>
                    <span>
                      Purchase Instant Ticket — {formatPrice(total)} TND
                    </span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* RIGHT COLUMN */}
          <div className="lg:col-span-5 space-y-6">
            {/* TICKET PREVIEW */}
            <div className="rounded-xl bg-primary text-on-primary overflow-hidden ambient-shadow">
              <div className="px-6 py-5 bg-primary-container flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-on-tertiary-container animate-pulse" />

                  <span className="font-label-lg text-label-lg text-on-primary">
                    Smart TUN_MOVE • Ticket Preview
                  </span>
                </div>

                <span className="font-label-sm text-label-sm px-2.5 py-1 rounded-full bg-primary text-inverse-primary">
                  PREVIEW
                </span>
              </div>

              <div className="p-6 space-y-6">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-label-sm text-label-sm text-on-primary-container uppercase tracking-wider">
                      Pass Type
                    </p>

                    <h3 className="font-headline-sm text-headline-sm text-on-primary mt-0.5">
                      {selectedTicket.name}
                    </h3>

                    <p className="font-body-md text-body-md text-primary-fixed mt-1">
                      {selectedLine}
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="font-label-sm text-label-sm text-on-primary-container">
                      Quantity
                    </p>

                    <p className="font-body-md text-body-md text-on-primary mt-0.5">
                      {quantity}
                    </p>
                  </div>
                </div>

                <div className="relative flex items-center">
                  <div className="w-full border-t border-dashed border-on-primary-container opacity-40" />
                </div>

                <div className="bg-surface-container-lowest text-on-surface rounded-xl p-5 flex flex-col items-center justify-center text-center">
                  <div className="w-44 h-44 bg-surface-container-lowest p-2 rounded-lg flex items-center justify-center border border-outline-variant">
                    <span
                      className="material-symbols-outlined text-primary"
                      style={{ fontSize: "148px" }}
                    >
                      qr_code_2
                    </span>
                  </div>

                  <p className="font-label-lg text-label-lg text-primary mt-3 flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[18px]">
                      info
                    </span>
                    <span>QR code generated after payment</span>
                  </p>
                </div>

                <div className="flex justify-between items-center">
                  <span className="font-label-md text-on-primary-container">
                    Total
                  </span>

                  <span className="font-title-lg text-on-primary">
                    {formatPrice(total)} TND
                  </span>
                </div>

                <p className="text-xs text-on-primary-container text-center">
                  This is a preview only. It is not a valid travel ticket.
                </p>
              </div>
            </div>

            {/* HOW IT WORKS */}
            <div className="p-5 rounded-xl bg-surface-container-low ambient-shadow">
              <h3 className="font-title-md text-title-md text-on-surface mb-4">
                How It Works
              </h3>

              <div className="grid grid-cols-3 gap-3">
                <div className="flex flex-col items-center text-center p-3 rounded-lg bg-surface-container-lowest">
                  <span className="w-7 h-7 rounded-full bg-primary text-on-primary font-label-sm text-label-sm flex items-center justify-center mb-2">
                    1
                  </span>

                  <span className="font-label-lg text-label-lg text-on-surface">
                    Choose Pass
                  </span>
                </div>

                <div className="flex flex-col items-center text-center p-3 rounded-lg bg-surface-container-lowest">
                  <span className="w-7 h-7 rounded-full bg-primary text-on-primary font-label-sm text-label-sm flex items-center justify-center mb-2">
                    2
                  </span>

                  <span className="font-label-lg text-label-lg text-on-surface">
                    Pay Securely
                  </span>
                </div>

                <div className="flex flex-col items-center text-center p-3 rounded-lg bg-surface-container-lowest">
                  <span className="w-7 h-7 rounded-full bg-primary text-on-primary font-label-sm text-label-sm flex items-center justify-center mb-2">
                    3
                  </span>

                  <span className="font-label-lg text-label-lg text-on-surface">
                    Scan QR Onboard
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* FOOTER */}
      <footer className="w-full bg-surface-container-low dark:bg-inverse-surface mt-16">
        <div className="flex flex-col md:flex-row justify-between items-center w-full max-w-7xl mx-auto px-6 py-8 gap-4">
          <div className="flex flex-col sm:flex-row items-center gap-3">
            <span className="text-title-lg font-title-lg text-primary dark:text-inverse-primary">
              Smart TUN_MOVE
            </span>

            <span className="text-body-md font-body-md text-on-surface-variant dark:text-surface-variant">
              © 2026 Smart TUN_MOVE. All rights reserved.
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-6">
            <Link
              className="text-label-sm font-label-sm text-on-surface-variant dark:text-surface-variant hover:text-primary transition-colors duration-200"
              to="/"
            >
              Privacy Policy
            </Link>

            <Link
              className="text-label-sm font-label-sm text-on-surface-variant dark:text-surface-variant hover:text-primary transition-colors duration-200"
              to="/"
            >
              Terms of Service
            </Link>

            <Link
              className="text-label-sm font-label-sm text-on-surface-variant dark:text-surface-variant hover:text-primary transition-colors duration-200"
              to="/"
            >
              Accessibility
            </Link>

            <Link
              className="text-label-sm font-label-sm text-on-surface-variant dark:text-surface-variant hover:text-primary transition-colors duration-200"
              to="/"
            >
              Support
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
