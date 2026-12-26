
import { useEffect, useState } from 'react';
import Layout, { card, input, primaryBtn } from './Layout';

const API = 'http://localhost:5000/api/auth';

// ==================== API ====================

async function request(path, method = 'GET', body) {
  const token = localStorage.getItem('token');

  const res = await fetch(API + path, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: body && JSON.stringify(body),
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data.message || `Erreur ${res.status}`);
  }

  return data;
}

// ==================== FORMULAIRE ====================

const empty = {
  nom: '',
  prenom: '',
  email: '',
  password: '',
  telephone: '',
  CIN: '',
  permisConduire: '',
  disponibilite: 'disponible',
  photo: '',
};

const fields = [
  ['nom', 'Nom'],
  ['prenom', 'Prénom'],
  ['email', 'Email', 'email'],
  ['password', 'Mot de passe', 'password'],
  ['telephone', 'Téléphone', 'tel'],
  ['CIN', 'CIN'],
  ['permisConduire', 'N° de permis'],
];

// ==================== STATUT ====================

const normalizeStatus = (value) => {
  // Compatibilité avec les anciennes données booléennes
  if (value === true) return 'disponible';
  if (value === false) return 'indisponible';

  const allowed = ['disponible', 'en_service', 'indisponible'];

  return allowed.includes(value) ? value : 'disponible';
};

const statut = (c) => {
  const status = normalizeStatus(c.disponibilite);

  const labels = {
    disponible: 'Disponible',
    en_service: 'En service',
    indisponible: 'Indisponible',
  };

  return labels[status];
};

// Petit point coloré comme Facebook
const StatusDot = ({ value }) => {
  const status = normalizeStatus(value);

  const colors = {
    disponible: 'bg-green-500',
    en_service: 'bg-blue-500',
    indisponible: 'bg-gray-400',
  };

  const labels = {
    disponible: 'Disponible',
    en_service: 'En service',
    indisponible: 'Indisponible',
  };

  return (
    <span className="inline-flex items-center gap-2 whitespace-nowrap">
      <span
        className={`h-2.5 w-2.5 rounded-full shrink-0 ${colors[status]}`}
      />
      <span className="text-sm text-on-surface">
        {labels[status]}
      </span>
    </span>
  );
};

// ==================== ANIMATIONS ====================

const css = `
@keyframes apparition {
  from {
    opacity: 0;
    transform: translateY(16px) scale(.96);
  }
}

.apparition {
  animation: apparition .3s ease-out;
}

@media (prefers-reduced-motion: reduce) {
  .apparition {
    animation: none;
  }
}
`;

// ==================== ICONES ====================

const paths = {
  modifier: 'M4 20h4L19 9l-4-4L4 16v4zM13 7l4 4',
  supprimer: 'M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3',
};

const Icon = ({ name, className = 'h-5 w-5' }) => (
  <svg
    viewBox="0 0 24 24"
    className={className}
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d={paths[name]} />
  </svg>
);

// ==================== PHOTO ====================

const Photo = ({ c, size = 'h-10 w-10' }) => (
  c.photo ? (
    <img
      src={c.photo}
      alt=""
      className={`${size} shrink-0 rounded-full object-cover`}
    />
  ) : (
    <span
      className={`${size} flex shrink-0 items-center justify-center rounded-full bg-surface-container-low font-bold text-primary`}
    >
      {`${c.prenom?.[0] ?? ''}${c.nom?.[0] ?? ''}`.toUpperCase() || '+'}
    </span>
  )
);

// ==================== REDUCTION PHOTO ====================

async function reduire(file) {
  const img = await createImageBitmap(file);

  const k = Math.min(1, 200 / Math.max(img.width, img.height));

  const canvas = document.createElement('canvas');

  canvas.width = img.width * k;
  canvas.height = img.height * k;

  canvas.getContext('2d').drawImage(
    img,
    0,
    0,
    canvas.width,
    canvas.height
  );

  return canvas.toDataURL('image/jpeg', 0.8);
}

// ==================== PAGE PERSONNEL ====================

export default function Personnel() {
  const [list, setList] = useState([]);
  const [form, setForm] = useState(null);
  const [q, setQ] = useState('');

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  // ==================== CHARGEMENT ====================

  const load = async () => {
    try {
      const data = await request('/');
      setList(Array.isArray(data) ? data : data.chauffeurs || []);
      setError('');
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  // ==================== OUVRIR FORMULAIRE ====================

  const open = (value) => {
    setError('');

    if (value === null) {
      setForm(null);
      return;
    }

    setForm({
      ...value,
      disponibilite: normalizeStatus(value.disponibilite),
    });
  };

  // ==================== ENREGISTREMENT ====================

  const save = async (e) => {
    e.preventDefault();

    if (saving) return;

    setSaving(true);
    setError('');

    try {
      // Vérification CIN : exactement 8 chiffres
      if (!/^\d{8}$/.test(String(form.CIN))) {
        throw new Error('Le CIN doit contenir exactement 8 chiffres');
      }

      // Vérification téléphone : exactement 8 chiffres
      if (!/^\d{8}$/.test(String(form.telephone))) {
        throw new Error('Le téléphone doit contenir exactement 8 chiffres');
      }

      const payload = {
        ...form,
        CIN: String(form.CIN),
        telephone: String(form.telephone),
        disponibilite: normalizeStatus(form.disponibilite),
      };

      if (form._id) {
        // Modification chauffeur
        await request(`/${form._id}`, 'PUT', payload);
      } else {
        // Création chauffeur
        await request('/register', 'POST', payload);
      }

      setForm(null);
      await load();

    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  // ==================== SUPPRESSION ====================

  const remove = async (c) => {
    if (!window.confirm(`Supprimer ${c.prenom} ${c.nom} ?`)) {
      return;
    }

    try {
      await request(`/${c._id}`, 'DELETE');
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  // ==================== RECHERCHE ====================

  const shown = list.filter((c) =>
    [
      c.nom,
      c.prenom,
      c.email,
      c.telephone,
      c.CIN,
      c.permisConduire,
      statut(c),
    ]
      .join(' ')
      .toLowerCase()
      .includes(q.toLowerCase())
  );

  // ==================== AFFICHAGE ====================

  return (
    <Layout
      title="Personnel"
      action={
        <button
          className={primaryBtn}
          onClick={() => open(empty)}
        >
          + Ajouter un chauffeur
        </button>
      }
    >
      <style>{css}</style>

      {/* Message d'erreur général */}
      {error && !form && (
        <p role="alert" className="mb-4 text-error">
          {error}
        </p>
      )}

      {/* ==================== FORMULAIRE ==================== */}

      {form && (
        <div className="fixed inset-0 z-50 flex overflow-y-auto bg-black/50 p-4">

          <form
            onSubmit={save}
            className={`${card} apparition m-auto grid w-full max-w-2xl gap-space-md shadow-2xl sm:grid-cols-2`}
          >
            <h2 className="text-xl font-bold sm:col-span-2">
              {form._id ? 'Modifier le chauffeur' : 'Nouveau chauffeur'}
            </h2>

            {/* PHOTO */}

            <label className="flex cursor-pointer flex-col items-center gap-space-xs sm:col-span-2">

              <span className="rounded-full border-2 border-dashed p-1 transition hover:scale-105">
                <Photo c={form} size="h-24 w-24 text-2xl" />
              </span>

              <span className="text-primary">
                {form.photo ? 'Changer la photo' : 'Ajouter une photo'}
              </span>

              <input
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={async (e) => {
                  const file = e.target.files[0];

                  if (!file) return;

                  try {
                    const photo = await reduire(file);

                    setForm((f) => f && { ...f, photo });
                  } catch {
                    setError('Image illisible, choisissez un fichier JPG ou PNG');
                  }
                }}
              />
            </label>

            {/* ERREUR FORMULAIRE */}

            {error && (
              <p role="alert" className="text-error sm:col-span-2">
                {error}
              </p>
            )}

            {/* CHAMPS */}

            {fields
              .filter(([key]) => !(form._id && key === 'password'))
              .map(([key, label, type = 'text']) => (
                <label
                  key={key}
                  className="flex flex-col gap-space-xs"
                >
                  {label}

                  <input
                    className={`${input} transition focus:ring-2 focus:ring-primary`}
                    type={type}
                    required
                    value={form[key] ?? ''}
                    maxLength={
                      key === 'CIN' || key === 'telephone'
                        ? 8
                        : undefined
                    }
                    minLength={
                      key === 'CIN' || key === 'telephone'
                        ? 8
                        : undefined
                    }
                    pattern={
                      key === 'CIN' || key === 'telephone'
                        ? '[0-9]{8}'
                        : undefined
                    }
                    inputMode={
                      key === 'CIN' || key === 'telephone'
                        ? 'numeric'
                        : undefined
                    }
                    onChange={(e) =>
                      setForm({
                        ...form,
                        [key]: e.target.value,
                      })
                    }
                  />
                </label>
              ))}

            {/* STATUT */}

            {form._id && (
              <label className="flex flex-col gap-space-xs">
                Statut

                <select
                  className={input}
                  value={normalizeStatus(form.disponibilite)}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      disponibilite: e.target.value,
                    })
                  }
                >
                  <option value="disponible">
                    Disponible
                  </option>

                  <option value="en_service">
                    En service
                  </option>

                  <option value="indisponible">
                    Indisponible
                  </option>
                </select>
              </label>
            )}

            {/* BOUTONS */}

            <div className="flex justify-end gap-space-sm sm:col-span-2">

              <button
                type="button"
                className={input}
                onClick={() => open(null)}
                disabled={saving}
              >
                Annuler
              </button>

              <button
                type="submit"
                className={primaryBtn}
                disabled={saving}
              >
                {saving ? 'Enregistrement...' : 'Enregistrer'}
              </button>

            </div>
          </form>
        </div>
      )}

      {/* ==================== LISTE PERSONNEL ==================== */}

      <section className={card}>

        {/* RECHERCHE */}

        <input
          className={`${input} mb-space-md w-full max-w-sm`}
          placeholder="Rechercher un chauffeur..."
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />

        {/* TABLEAU */}

        <div className="overflow-x-auto">

          <table className="w-full text-left">

            <thead className="bg-surface-container-low text-on-surface-variant">

              <tr>
                {[
                  'Nom',
                  'Email',
                  'Téléphone',
                  'CIN',
                  'Permis',
                  'Statut',
                  'Actions',
                ].map((h) => (
                  <th
                    key={h}
                    className="p-space-md whitespace-nowrap"
                  >
                    {h}
                  </th>
                ))}
              </tr>

            </thead>

            <tbody>

              {shown.map((c) => (

                <tr
                  key={c._id}
                  className="transition hover:bg-surface-container-low"
                >

                  {/* NOM ET PHOTO */}

                  <td className="p-space-md">
                    <div className="flex items-center gap-space-sm whitespace-nowrap">
                      <Photo c={c} />
                      {c.prenom} {c.nom}
                    </div>
                  </td>

                  {/* INFORMATIONS */}

                  {[c.email, c.telephone || '—', c.CIN, c.permisConduire].map(
                    (v, i) => (
                      <td key={i} className="p-space-md whitespace-nowrap">
                        {v || '—'}
                      </td>
                    )
                  )}

                  {/* STATUT AVEC POINT COLORE */}

                  <td className="p-space-md">
                    <StatusDot value={c.disponibilite} />
                  </td>

                  {/* ACTIONS */}

                  <td className="p-space-md whitespace-nowrap">

                    <button
                      type="button"
                      title="Modifier"
                      aria-label="Modifier"
                      onClick={() => open(c)}
                      className="text-primary mr-2 rounded-full bg-surface-container-low p-2 transition hover:-translate-y-1 hover:scale-110 hover:shadow-lg active:scale-95"
                    >
                      <Icon name="modifier" />
                    </button>

                    <button
                      type="button"
                      title="Supprimer"
                      aria-label="Supprimer"
                      onClick={() => remove(c)}
                      className="text-error rounded-full bg-surface-container-low p-2 transition hover:-translate-y-1 hover:scale-110 hover:shadow-lg active:scale-95"
                    >
                      <Icon name="supprimer" />
                    </button>

                  </td>

                </tr>

              ))}

            </tbody>

          </table>

        </div>

        {/* CHARGEMENT */}

        {loading && (
          <p className="p-space-md">
            Chargement...
          </p>
        )}

        {/* AUCUN RÉSULTAT */}

        {!loading && !shown.length && (
          <p className="p-space-md text-on-surface-variant">
            Aucun chauffeur trouvé.
          </p>
        )}

      </section>
    </Layout>
  );
}
