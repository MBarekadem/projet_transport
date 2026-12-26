
import { useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useNavigate
} from 'react-router-dom';

import { api } from './api';
import './index.css';

import Accueil from './pages/Accueil';
import Lignes from './pages/Lignes';
import Carte from './pages/Carte';
import Billets from './pages/Billets';
import Connexion from './pages/Connexion';
import Dashboard from './pages/Dashboard';
import Chauffeur from './pages/Chauffeur';

import Personnel from './pages/Personnel';
import Trajet from './pages/Trajet';
import Reclamations from './pages/Reclamations';
import Bus from './pages/Bus';



// Protection des pages selon le rôle
function ProtectedRoute({ role, children }) {
  const token = localStorage.getItem('token');
  const userRole = localStorage.getItem('role');

  if (!token || userRole !== role) {
    return <Navigate to="/sign_in" replace />;
  }

  return children;
}

// Page de connexion
function ConnexionPage() {
  return <Connexion />;
}

// Dashboard administrateur
function AdminPage() {
  return (
    <ProtectedRoute role="admin">
      <Dashboard />
    </ProtectedRoute>
  );
}

// Espace chauffeur
function ChauffeurPage() {
  useEffect(() => {
    let watch;

    const on = (id, fn) => {
      const el = document.getElementById(id);

      el?.addEventListener('click', () => {
        fn().catch((e) => alert(e.message));
      });
    };

    const statut = async (s) => {
      const [trajet] = await api('/trajets');

      if (!trajet) {
        throw new Error('Aucun trajet programmé');
      }

      await api(`/trajets/${trajet._id}/statut`, 'PATCH', {
        statut: s
      });

      return trajet;
    };

    on('btn-start-trip', async () => {
      const t = await statut('en_cours');

      watch = navigator.geolocation?.watchPosition(({ coords }) =>
        api(`/trajets/${t._id}/position`, 'POST', {
          lat: coords.latitude,
          lng: coords.longitude
        }).catch(console.error)
      );
    });

    on('btn-end-trip', async () => {
      await statut('termine');

      if (watch !== undefined) {
        navigator.geolocation?.clearWatch(watch);
      }
    });

    on('btn-report-delay', () => statut('retarde'));

    on('btn-report-incident', () =>
      api('/incidents', 'POST', {
        type: 'autre',
        description: 'Signalé depuis le portail'
      })
    );

    return () => {
      if (watch !== undefined) {
        navigator.geolocation?.clearWatch(watch);
      }
    };
  }, []);

  return (
    <ProtectedRoute role="chauffeur">
      <Chauffeur />
    </ProtectedRoute>
  );
}

createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <Routes>
       {/* Pages publiques */}
      <Route path="/" element={<Accueil />} />
      <Route path="/lines" element={<Lignes />} />
      <Route path="/map" element={<Carte />} />
      <Route path="/ticker" element={<Billets />} />

      {/* Connexion */}
      <Route path="/sign_in" element={<ConnexionPage />} />

      {/* Espace administrateur */}
      <Route
        path="/admin/dashboard"
        element={<AdminPage />}
      />
        <Route path="/admin/personnel" element={<ProtectedRoute role="admin"><Personnel /></ProtectedRoute>} />
<Route path="/admin/trajet" element={<ProtectedRoute role="admin"><Trajet /></ProtectedRoute>} />
<Route path="/admin/bus" element={<ProtectedRoute role="admin"><Bus /></ProtectedRoute>} />
<Route path="/admin/reclamations" element={<ProtectedRoute role="admin"><Reclamations /></ProtectedRoute>} />
   

      {/* Espace chauffeur */}
      <Route
        path="/chauffeur/dashboard"
        element={<ChauffeurPage />}
      />

      {/* Redirection si URL inconnue */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  </BrowserRouter>
);
