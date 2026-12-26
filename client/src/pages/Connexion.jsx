import { useState } from "react";
import { useNavigate } from "react-router-dom";

import signInImage from "../assets/sign_in.png";
import logo from "../assets/logo.png";

export default function Connexion() {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    const email = e.currentTarget.elements.email.value.trim();
    const password = e.currentTarget.elements.password.value;

    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/api/auth/login`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ email, password }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Erreur de connexion");
      }

      if (!["admin", "chauffeur"].includes(data.role)) {
        throw new Error("Rôle non autorisé");
      }

      localStorage.setItem("token", data.token);
      localStorage.setItem("role", data.role);

      if (data.role === "admin") {
        navigate("/admin/dashboard");
      } else if (data.role === "chauffeur") {
        localStorage.setItem(
          "chauffeur",
          JSON.stringify(data.chauffeur)
        );

        navigate("/chauffeur/dashboard");
      }
    } catch (err) {
      setError(err.message || "Erreur de connexion");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-surface text-on-surface">

     <main className="
  relative
  min-h-screen
  w-full
  flex
  items-center
  justify-center
  px-4
  pt-20
  pb-6
  sm:px-6
  lg:px-8
">
  
        <div className="
          w-full
          max-w-6xl
          mx-auto
          grid
          grid-cols-1
          lg:grid-cols-2
          gap-6
          lg:gap-10
          items-stretch
        ">

          {/* IMAGE DU BUS */}

         {/* IMAGE DU BUS */}

<div className="
  hidden lg:block
  relative
  overflow-hidden
  rounded-2xl
  bg-primary-container
  min-h-[600px]
  shadow-xl
">

  {/* IMAGE */}
  <img
    src={signInImage}
    alt="Transport en bus Kari Win"
    className="
      absolute inset-0
      w-full h-full
      object-cover
    "
  />

  {/* BOUTON RETOUR DEVANT L'IMAGE */}
  <button
    type="button"
    onClick={() => navigate('/')}
    className="
      absolute
      top-6 left-6
      z-20
      flex items-center gap-2
      px-4 py-2
      bg-white/90
      backdrop-blur-sm
      text-green-700
      font-semibold
      rounded-xl
      shadow-lg
      hover:bg-green-600
      hover:text-white
      transition-all
    "
  >
    <span className="material-symbols-outlined">
      arrow_back
    </span>
    Retour
  </button>

</div>
          {/* FORMULAIRE */}
          

          <div className="
            w-full
            flex
            flex-col
            justify-center
          ">

            <div className="
              w-full
              max-w-md
              mx-auto
              bg-surface-container-lowest
              rounded-2xl
              shadow-lg
              p-5
              sm:p-8
              lg:p-10
            ">

              {/* LOGO */}

              <div className="
                flex
                flex-col
                items-center
                justify-center
                mb-8
              ">
                

                <img
                  src={logo}
                  alt="Kari Win Logo"
                  className="
                    w-32
                    sm:w-40
                    h-auto
                    object-contain
                    mb-4
                  "
                />

                <h2 className="
                  text-2xl
                  sm:text-3xl
                  font-bold
                  text-on-surface
                  text-center
                ">
                  Welcome back
                </h2>

                <p className="
                  text-sm
                  sm:text-base
                  text-on-surface-variant
                  text-center
                  mt-2
                ">
                  Connectez-vous à votre compte
                </p>

              </div>

              {/* FORMULAIRE LOGIN */}

              <form
                onSubmit={handleLogin}
                className="flex flex-col gap-5"
              >

                {/* EMAIL */}

                <div className="flex flex-col gap-2">

                  <label
                    htmlFor="login-email"
                    className="text-sm font-medium"
                  >
                    Email address
                  </label>

                  <div className="relative flex items-center">

                    <span className="
                      material-symbols-outlined
                      absolute
                      left-3
                      text-on-surface-variant
                    ">
                      mail
                    </span>

                    <input
                      type="email"
                      name="email"
                      id="login-email"
                      placeholder="test@kari.tn"
                      autoComplete="username"
                      required
                      className="
                        w-full
                        min-w-0
                        pl-11
                        pr-4
                        py-3
                        rounded-lg
                        bg-surface-container-low
                        text-on-surface
                        text-sm
                        sm:text-base
                        focus:outline-none
                        focus:ring-2
                        focus:ring-primary
                        transition-all
                      "
                    />

                  </div>

                </div>

                {/* PASSWORD */}

                <div className="flex flex-col gap-2">

                  <label
                    htmlFor="login-password"
                    className="text-sm font-medium"
                  >
                    Password
                  </label>

                  <div className="relative flex items-center">

                    <span className="
                      material-symbols-outlined
                      absolute
                      left-3
                      text-on-surface-variant
                    ">
                      lock
                    </span>

                    <input
                      type={showPassword ? "text" : "password"}
                      name="password"
                      id="login-password"
                      placeholder="••••••••"
                      autoComplete="current-password"
                      required
                      className="
                        w-full
                        min-w-0
                        pl-11
                        pr-12
                        py-3
                        rounded-lg
                        bg-surface-container-low
                        text-on-surface
                        text-sm
                        sm:text-base
                        focus:outline-none
                        focus:ring-2
                        focus:ring-primary
                        transition-all
                      "
                    />

                    <button
                      type="button"
                      onClick={() =>
                        setShowPassword(!showPassword)
                      }
                      aria-label={
                        showPassword
                          ? "Masquer le mot de passe"
                          : "Afficher le mot de passe"
                      }
                      className="
                        absolute
                        right-3
                        flex
                        items-center
                        text-on-surface-variant
                        hover:text-primary
                      "
                    >

                      <span className="material-symbols-outlined">
                        {showPassword
                          ? "visibility_off"
                          : "visibility"}
                      </span>

                    </button>

                  </div>

                </div>

                {/* REMEMBER ME */}

                <div className="
                  flex
                  flex-wrap
                  items-center
                  justify-between
                  gap-3
                ">

                  <label className="
                    inline-flex
                    items-center
                    gap-2
                    cursor-pointer
                  ">

                    <input
                      type="checkbox"
                      defaultChecked
                      className="
                        w-4
                        h-4
                        rounded
                        accent-primary
                      "
                    />

                    <span className="
                      text-xs
                      sm:text-sm
                      text-on-surface-variant
                    ">
                      Remember me on this device
                    </span>

                  </label>

                </div>

                {/* ERROR */}

                {error && (
                  <div
                    role="alert"
                    className="
                      p-3
                      rounded-lg
                      bg-red-100
                      text-red-700
                      text-sm
                      break-words
                    "
                  >
                    {error}
                  </div>
                )}

                {/* LOGIN BUTTON */}

                <button
                  type="submit"
                  disabled={loading}
                  className="
                    w-full
                    min-h-[48px]
                    px-5
                    py-3
                    rounded-lg
                    bg-primary
                    text-on-primary
                    font-semibold
                    flex
                    items-center
                    justify-center
                    gap-2
                    hover:opacity-90
                    transition-all
                    disabled:opacity-50
                    disabled:cursor-not-allowed
                  "
                >

                  <span>
                    {loading
                      ? "Authenticating..."
                      : "Login"}
                  </span>

                  <span
                    className={
                      "material-symbols-outlined " +
                      (loading ? "animate-spin" : "")
                    }
                  >
                    {loading
                      ? "progress_activity"
                      : "arrow_forward"}
                  </span>

                </button>

              </form>

            </div>

          </div>

        </div>

      </main>
      

    </div>
  );
}