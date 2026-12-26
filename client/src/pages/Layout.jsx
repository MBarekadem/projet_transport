import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import logo from '../assets/logo.png';

// État sauvegardé dans le navigateur (à remplacer plus tard par votre API)
export function useStored(key, initial) {
  const [value, setValue] = useState(() => {
    try { return JSON.parse(localStorage.getItem(key)) ?? initial; } catch { return initial; }
  });
  useEffect(() => { localStorage.setItem(key, JSON.stringify(value)); }, [key, value]);
  return [value, setValue];
}

const links = [
  ['/admin/dashboard', 'admin_panel_settings', 'Dashboard'],
  ['/admin/bus', 'directions_bus', 'Bus'],
  ['/admin/personnel', 'person', 'Personnel'],
  ['/admin/trajet', 'map', 'Trajet'],
  ['/admin/reclamations', 'report_problem', 'Réclamations'],
];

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

export default function Layout({ title, action, children }) {
  return (
    <div className="bg-surface text-on-surface font-body-md text-body-md min-h-screen">
      <aside className="fixed left-0 top-0 h-full w-64 bg-surface-container-low flex flex-col pt-space-lg">
        <Link to="/" className="flex items-center gap-space-sm px-space-lg mb-space-xl">
          <img alt="Smart TUN_MOVE Logo" className="h-12 w-auto object-contain" src={logo} />
          <span className="font-headline-sm text-headline-sm text-primary tracking-tight">Kari Win ?</span>
        </Link>
        <nav className="px-space-md space-y-space-xs">
          {links.map(([to, icon, label]) => (
            <NavLink key={to} to={to} end className={({ isActive }) =>
              `flex items-center px-space-md py-space-sm rounded-lg font-label-lg text-label-lg ${isActive ? 'bg-primary-container text-on-primary-container' : 'text-on-surface-variant hover:bg-surface-container-high'}`}>
              <span className="material-symbols-outlined mr-space-sm text-[20px]">{icon}</span>{label}
            </NavLink>
          ))}
        </nav>
        <LogoutButton />
      </aside>
      <main className="pl-64">
        <div className="p-space-xl flex flex-col gap-space-lg">
          <div className="flex flex-wrap items-center justify-between gap-space-md">
            <h1 className="font-headline-lg text-headline-lg">{title}</h1>
            {action}
          </div>
          {children}
        </div>
      </main>
    </div>
  );
}

export const card = 'bg-surface-container-lowest rounded-xl p-space-lg shadow-sm';
export const input = 'px-space-md py-space-sm rounded-lg bg-surface-container-low text-on-surface';
export const primaryBtn = 'px-space-md py-space-sm rounded-lg bg-primary text-on-primary font-label-lg text-label-lg disabled:opacity-40';