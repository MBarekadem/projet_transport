
import { useState, useEffect } from 'react';
import Layout, { card, input, primaryBtn } from './Layout';
import { BusStats, BusCards } from './BusUI';

const API_BUS = 'http://localhost:5000/api/buses';
const API_AUTH = 'http://localhost:5000/api/auth';

const empty = {
  registrationNumber: '',
  label: '',
  capacity: '',
  photos: [],
  assignedDriver: '',
  status: 'available'
};

const statusConfig = {
  available: {
    label: 'Disponible',
    color: 'bg-green-100 text-green-700',
    dot: 'bg-green-500'
  },
  in_service: {
    label: 'En service',
    color: 'bg-blue-100 text-blue-700',
    dot: 'bg-blue-500'
  },
  maintenance: {
    label: 'Maintenance',
    color: 'bg-orange-100 text-orange-700',
    dot: 'bg-orange-500'
  },
  inactive: {
    label: 'Inactif',
    color: 'bg-gray-100 text-gray-600',
    dot: 'bg-gray-400'
  }
};

const getId = (value) => {
  if (!value) return '';
  return typeof value === 'object' ? value._id : value;
};

const getDriverName = (driver) => {
  if (!driver) return 'Non affecté';

  if (typeof driver === 'string') return 'Chauffeur affecté';

  return `${driver.prenom || ''} ${driver.nom || ''}`.trim();
};

const request = async (url, method = 'GET', body = null) => {
  const token = localStorage.getItem('token');

  const response = await fetch(url, {
    method,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    },
    ...(body !== null ? { body: JSON.stringify(body) } : {})
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || 'Une erreur est survenue.');
  }

  return data;
};

// Conversion et réduction des images
const resizeImage = (file) => {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('Format image invalide.'));
      return;
    }

    const reader = new FileReader();

    reader.onload = (event) => {
      const image = new Image();

      image.onload = () => {
        const canvas = document.createElement('canvas');
        const maxWidth = 700;
        const ratio = Math.min(1, maxWidth / image.width);

        canvas.width = Math.round(image.width * ratio);
        canvas.height = Math.round(image.height * ratio);

        const ctx = canvas.getContext('2d');
        ctx.drawImage(image, 0, 0, canvas.width, canvas.height);

        resolve(canvas.toDataURL('image/jpeg', 0.75));
      };

      image.onerror = () => reject(new Error('Image illisible.'));
      image.src = event.target.result;
    };

    reader.onerror = () => reject(new Error('Erreur de lecture.'));
    reader.readAsDataURL(file);
  });
};

// Badge statut
const StatusBadge = ({ value }) => {
  const status = statusConfig[value] || statusConfig.inactive;

  return (
    <span className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold ${status.color}`}>
      <span className={`h-2 w-2 rounded-full ${status.dot}`} />
      {status.label}
    </span>
  );
};

// Bouton icône
const IconButton = ({ children, onClick, title, color = 'primary' }) => {
  const colors = {
    primary: 'text-primary hover:bg-primary/10',
    blue: 'text-blue-600 hover:bg-blue-50',
    red: 'text-red-500 hover:bg-red-50'
  };

  return (
    <button
      type="button"
      title={title}
      onClick={onClick}
      className={`rounded-xl p-2 transition-all duration-200 hover:scale-110 active:scale-95 ${colors[color]}`}
    >
      {children}
    </button>
  );
};

// Modal
const Modal = ({ children, onClose, maxWidth = 'max-w-2xl' }) => (
  <div
    className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-3 backdrop-blur-sm animate-[fadeIn_.2s_ease-out]"
    onMouseDown={(e) => {
      if (e.target === e.currentTarget) onClose();
    }}
  >
    <div
      className={`relative max-h-[92vh] w-full ${maxWidth} overflow-y-auto rounded-2xl bg-surface p-5 shadow-2xl animate-[fadeIn_.3s_ease-out] sm:p-7`}
    >
      {children}
    </div>
  </div>
);

// Galerie de photos
const PhotoGallery = ({ photos, onRemove, onView, editable = false }) => {
  if (!photos?.length) {
    return (
      <div className="flex min-h-32 flex-col items-center justify-center rounded-xl border-2 border-dashed border-outline-variant bg-surface-container-low p-5">
  
        <p className="mt-2 text-sm text-on-surface-variant">
          Aucune photo ajoutée
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {photos.map((photo, index) => (
        <div
          key={`${index}-${photo.slice(0, 30)}`}
          className="group relative aspect-[4/3] overflow-hidden rounded-xl bg-surface-container-low"
        >
          <img
            src={photo}
            alt={`Photo du bus ${index + 1}`}
            onClick={() => onView?.(photo)}
            className="h-full w-full cursor-pointer object-cover transition-transform duration-300 group-hover:scale-110"
          />

          {editable && (
            <button
              type="button"
              onClick={() => onRemove(index)}
              className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-red-500 text-white shadow-lg transition hover:scale-110"
              title="Supprimer cette photo"
            >
              ×
            </button>
          )}

          <span className="absolute bottom-2 left-2 rounded-lg bg-black/60 px-2 py-1 text-xs text-white">
            Photo {index + 1}
          </span>
        </div>
      ))}
    </div>
  );
};

export default function Bus() {
  const [list, setList] = useState([]);
  const [drivers, setDrivers] = useState([]);

  const [form, setForm] = useState(null);
  const [selected, setSelected] = useState(null);
  const [viewPhoto, setViewPhoto] = useState(null);

  const [q, setQ] = useState('');
  const [filter, setFilter] = useState('all');

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Chargement des données réelles
  const loadData = async () => {
    try {
      setLoading(true);

      const [busData, driverData] = await Promise.all([
        request(API_BUS),
        request(API_AUTH)
      ]);

      setList(
        Array.isArray(busData)
          ? busData
          : busData.buses || []
      );

      setDrivers(
        Array.isArray(driverData)
          ? driverData
          : driverData.chauffeurs || []
      );

      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Ouverture formulaire
  const openForm = (bus = null) => {
    setError('');
    setSuccess('');

    if (bus) {
      setForm({
        _id: bus._id,
        registrationNumber: bus.registrationNumber || '',
        label: bus.label || '',
        capacity: bus.capacity ?? '',
        photos: Array.isArray(bus.photos) ? [...bus.photos] : [],
        assignedDriver: getId(bus.assignedDriver),
        status: bus.status || 'available'
      });
    } else {
      setForm({ ...empty });
    }
  };

  const change = (key) => (e) => {
    setForm((prev) => ({
      ...prev,
      [key]: e.target.value
    }));
  };

  // Ajout de plusieurs photos
  const handlePhotos = async (e) => {
    const files = Array.from(e.target.files || []);

    if (!files.length) return;

    if (form.photos.length + files.length > 10) {
      setError('Maximum 10 photos par bus.');
      e.target.value = '';
      return;
    }

    try {
      setError('');

      const maxSize = 8 * 1024 * 1024;

      for (const file of files) {
        if (!file.type.startsWith('image/')) {
          throw new Error('Un fichier sélectionné n’est pas une image.');
        }

        if (file.size > maxSize) {
          throw new Error('Chaque image doit faire moins de 8 Mo.');
        }
      }

      const converted = await Promise.all(
        files.map((file) => resizeImage(file))
      );

      setForm((prev) => ({
        ...prev,
        photos: [...prev.photos, ...converted]
      }));
    } catch (err) {
      setError(err.message);
    }

    e.target.value = '';
  };

  // Suppression photo individuelle
  const removePhoto = (index) => {
    setForm((prev) => ({
      ...prev,
      photos: prev.photos.filter((_, i) => i !== index)
    }));
  };

  // Enregistrement
  const save = async (e) => {
    e.preventDefault();

    setError('');

    const numero = form.registrationNumber.trim().toUpperCase();

    if (!numero) {
      return setError('Le numéro du bus est obligatoire.');
    }

    if (!form.label.trim()) {
      return setError('Le modèle du bus est obligatoire.');
    }

    if (!Number.isInteger(Number(form.capacity)) || Number(form.capacity) < 1) {
      return setError('Veuillez saisir une capacité valide.');
    }

    const duplicate = list.some(
      (b) =>
        b._id !== form._id &&
        b.registrationNumber?.toUpperCase() === numero
    );

    if (duplicate) {
      return setError('Ce numéro de bus existe déjà.');
    }

    // Un chauffeur ne peut pas être affecté à deux bus
    if (form.assignedDriver) {
      const assigned = list.some(
        (b) =>
          b._id !== form._id &&
          getId(b.assignedDriver) === form.assignedDriver
      );

      if (assigned) {
        return setError('Ce chauffeur est déjà affecté à un autre bus.');
      }
    }

    const payload = {
      registrationNumber: numero,
      label: form.label.trim(),
      capacity: Number(form.capacity),
      photos: form.photos,
      assignedDriver: form.assignedDriver || null,
      status: form.status
    };

    try {
      setSaving(true);

      if (form._id) {
        await request(`${API_BUS}/${form._id}`, 'PUT', payload);
      } else {
        await request(API_BUS, 'POST', payload);
      }

      setForm(null);

      setSuccess(
        form._id
          ? 'Bus modifié avec succès.'
          : 'Bus ajouté avec succès.'
      );

      await loadData();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  // Suppression bus
  const removeBus = async (bus) => {
    if (!window.confirm(`Voulez-vous supprimer le bus ${bus.registrationNumber} ?`)) {
      return;
    }

    try {
      await request(`${API_BUS}/${bus._id}`, 'DELETE');

      setSelected(null);
      setSuccess('Bus supprimé avec succès.');

      await loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  // Recherche et filtres
  const shown = list.filter((b) => {
    const searchText = [
      b.registrationNumber,
      b.label,
      getDriverName(b.assignedDriver)
    ].join(' ').toLowerCase();

    const matchesSearch = searchText.includes(q.toLowerCase());
    const matchesFilter = filter === 'all' || b.status === filter;

    return matchesSearch && matchesFilter;
  });

  const stats = [
    {
      label: 'Total des bus',
      value: list.length,
      icon: ''
    },
    {
      label: 'Disponibles',
      value: list.filter((b) => b.status === 'available').length,
      icon: ''
    },
    {
      label: 'En service',
      value: list.filter((b) => b.status === 'in_service').length,
      icon: ''
    },
    {
      label: 'Maintenance',
      value: list.filter((b) => b.status === 'maintenance').length,
      icon: ''
    }
  ];

  return (
    <Layout
      title="Gestion des bus"
      action={
        <button
          className={`${primaryBtn} transition-all duration-300 hover:scale-105 active:scale-95`}
          onClick={() => openForm()}
        >
          + Ajouter un bus
        </button>
      }
    >
      <div className="space-y-space-lg animate-[fadeIn_.35s_ease-out]">

        {/* Notifications */}
        {error && !form && (
          <div className="flex items-center justify-between rounded-xl bg-red-50 p-4 text-sm text-red-700">
            {error}
            <button onClick={() => setError('')}>×</button>
          </div>
        )}

        {success && (
          <div className="flex items-center justify-between rounded-xl bg-green-50 p-4 text-sm text-green-700 animate-[fadeIn_.3s_ease-out]">
            {success}
            <button onClick={() => setSuccess('')}>×</button>
          </div>
        )}

        {/* Statistiques issues de MongoDB */}
        <BusStats list={list} />

        {/* Liste */}
        <section className={card}>
          <div className="mb-space-md flex flex-col justify-between gap-space-md lg:flex-row lg:items-center">
            <div>
              <h2 className="text-lg font-bold">Parc automobile</h2>
              <p className="text-sm text-on-surface-variant">
                {shown.length} bus trouvé(s)
              </p>
            </div>

            <div className="flex flex-col gap-space-sm sm:flex-row">
              <input
                className={`${input} w-full sm:w-64`}
                placeholder="Rechercher un bus..."
                value={q}
                onChange={(e) => setQ(e.target.value)}
              />

              <select
                className={input}
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
              >
                <option value="all">Tous les statuts</option>
                <option value="available">Disponible</option>
                <option value="in_service">En service</option>
                <option value="maintenance">Maintenance</option>
                <option value="inactive">Inactif</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="flex justify-center py-16">
              <div className="h-9 w-9 animate-spin rounded-full border-4 border-primary border-t-transparent" />
            </div>
          ) : (
           <BusCards buses={shown} onView={setSelected} onEdit={openForm} onDelete={removeBus} />
          )}

          {!loading && shown.length === 0 && (
            <div className="py-16 text-center">
              <div className="mb-3 text-5xl">🚌</div>
              <p className="font-semibold">Aucun bus trouvé</p>
              <p className="mt-1 text-sm text-on-surface-variant">
                Aucun résultat ne correspond à votre recherche.
              </p>
            </div>
          )}
        </section>
      </div>

      {/* MODAL AJOUT / MODIFICATION */}
      {form && (
        <Modal onClose={() => setForm(null)}>
          <div className="mb-space-md flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold">
                {form._id ? 'Modifier le bus' : 'Ajouter un bus'}
              </h2>
              <p className="mt-1 text-sm text-on-surface-variant">
                Informations et galerie du véhicule
              </p>
            </div>

            <button
              type="button"
              onClick={() => setForm(null)}
              className="rounded-full px-3 py-1 text-2xl transition hover:bg-surface-container-low"
            >
              ×
            </button>
          </div>

          <form onSubmit={save} className="space-y-space-md">

            {/* Galerie */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold">Photos du bus</h3>
                <span className="text-xs text-on-surface-variant">
                  {form.photos.length}/10
                </span>
              </div>

              <PhotoGallery
                photos={form.photos}
                editable
                onRemove={removePhoto}
                onView={setViewPhoto}
              />

              {form.photos.length < 10 && (
                <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-primary/40 bg-primary/5 p-5 text-center transition-all duration-300 hover:border-primary hover:bg-primary/10">
                  <span className="font-semibold text-primary">
                    Ajouter des photos
                  </span>
                  <span className="mt-1 text-xs text-on-surface-variant">
                    Sélectionnez plusieurs images à la fois
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    onChange={handlePhotos}
                  />
                </label>
              )}
            </div>

            {/* Informations */}
            <div className="grid gap-space-md sm:grid-cols-2">

              <label className="flex flex-col gap-space-xs text-sm font-medium">
                Numéro d'immatriculation
                <input
                  className={input}
                  required
                  placeholder="Ex : TN-104"
                  value={form.registrationNumber}
                  onChange={change('registrationNumber')}
                />
              </label>

              <label className="flex flex-col gap-space-xs text-sm font-medium">
                Modèle du bus
                <input
                  className={input}
                  required
                  placeholder="Ex : Mercedes Citaro"
                  value={form.label}
                  onChange={change('label')}
                />
              </label>

              <label className="flex flex-col gap-space-xs text-sm font-medium">
                Nombre de places
                <input
                  className={input}
                  required
                  type="number"
                  min="1"
                  value={form.capacity}
                  onChange={change('capacity')}
                />
              </label>

              <label className="flex flex-col gap-space-xs text-sm font-medium">
                Chauffeur affecté
                <select
                  className={input}
                  value={form.assignedDriver}
                  onChange={change('assignedDriver')}
                >
                  <option value="">Aucun chauffeur</option>

                  {drivers.map((d) => {
                    const assigned = list.some(
                      (b) =>
                        b._id !== form._id &&
                        getId(b.assignedDriver) === d._id
                    );

                    return (
                      <option
                        key={d._id}
                        value={d._id}
                        disabled={assigned}
                      >
                        {d.prenom} {d.nom}
                        {assigned ? ' (Déjà affecté)' : ''}
                      </option>
                    );
                  })}
                </select>
              </label>

              <label className="flex flex-col gap-space-xs text-sm font-medium sm:col-span-2">
                Statut du bus
                <select
                  className={input}
                  value={form.status}
                  onChange={change('status')}
                >
                  <option value="available">Disponible</option>
                  <option value="in_service">En service</option>
                  <option value="maintenance">Maintenance</option>
                  <option value="inactive">Inactif</option>
                </select>
              </label>
            </div>

            {error && (
              <div role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">
                {error}
              </div>
            )}

            <div className="flex flex-wrap gap-space-sm border-t border-outline-variant/30 pt-space-md">
              <button
                type="submit"
                disabled={saving}
                className={`${primaryBtn} disabled:cursor-not-allowed disabled:opacity-50`}
              >
                {saving ? 'Enregistrement...' : form._id ? 'Enregistrer les modifications' : 'Ajouter le bus'}
              </button>

              <button
                type="button"
                className={`${input} transition hover:bg-surface-container-low`}
                onClick={() => setForm(null)}
              >
                Annuler
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* MODAL CONSULTATION */}
      {selected && (
        <Modal onClose={() => setSelected(null)} maxWidth="max-w-3xl">
          <div className="mb-space-md flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold">Détails du bus</h2>
              <p className="text-sm text-on-surface-variant">
                {selected.registrationNumber}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setSelected(null)}
              className="rounded-full px-3 py-1 text-2xl hover:bg-surface-container-low"
            >
              ×
            </button>
          </div>

          {/* Galerie consultation */}
          <div className="mb-space-lg">
            <h3 className="mb-3 font-semibold">
              Galerie photos ({selected.photos?.length || 0})
            </h3>

            {selected.photos?.length ? (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {selected.photos.map((photo, index) => (
                  <button
                    type="button"
                    key={index}
                    onClick={() => setViewPhoto(photo)}
                    className="group aspect-[4/3] overflow-hidden rounded-xl bg-surface-container-low"
                  >
                    <img
                      src={photo}
                      alt={`Photo ${index + 1}`}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-110"
                    />
                  </button>
                ))}
              </div>
            ) : (
              <div className="flex h-36 items-center justify-center rounded-xl bg-surface-container-low text-4xl">
                
              </div>
            )}
          </div>

          {/* Informations */}
          <div className="grid gap-4 sm:grid-cols-2">

            <div className="rounded-xl bg-surface-container-low p-4">
              <p className="text-xs text-on-surface-variant">Immatriculation</p>
              <p className="mt-1 font-bold">
                {selected.registrationNumber}
              </p>
            </div>

            <div className="rounded-xl bg-surface-container-low p-4">
              <p className="text-xs text-on-surface-variant">Modèle</p>
              <p className="mt-1 font-bold">
                {selected.label || '—'}
              </p>
            </div>

            <div className="rounded-xl bg-surface-container-low p-4">
              <p className="text-xs text-on-surface-variant">Capacité</p>
              <p className="mt-1 font-bold">
                {selected.capacity} places
              </p>
            </div>

            <div className="rounded-xl bg-surface-container-low p-4">
              <p className="text-xs text-on-surface-variant">Chauffeur affecté</p>
              <p className="mt-1 font-bold">
                {getDriverName(selected.assignedDriver)}
              </p>
            </div>

            <div className="rounded-xl bg-surface-container-low p-4 sm:col-span-2">
              <p className="mb-2 text-xs text-on-surface-variant">Statut</p>
              <StatusBadge value={selected.status} />
            </div>

            <div className="rounded-xl bg-surface-container-low p-4 sm:col-span-2">
              <p className="text-xs text-on-surface-variant">Localisation GPS</p>

              {selected.currentLocation?.latitude != null &&
               selected.currentLocation?.longitude != null ? (
                <div className="mt-2 space-y-1 text-sm">
                  <p>Latitude : {selected.currentLocation.latitude}</p>
                  <p>Longitude : {selected.currentLocation.longitude}</p>
                  <p>
                    Dernière mise à jour : {
                      selected.currentLocation.updatedAt
                        ? new Date(selected.currentLocation.updatedAt).toLocaleString('fr-FR')
                        : 'Date inconnue'
                    }
                  </p>
                </div>
              ) : (
                <p className="mt-1 text-sm text-on-surface-variant">
                  Aucune position GPS enregistrée.
                </p>
              )}
            </div>
          </div>

          <div className="mt-space-lg flex flex-wrap gap-space-sm">
            <button
              className={primaryBtn}
              onClick={() => {
                const bus = selected;
                setSelected(null);
                openForm(bus);
              }}
            >
             Modifier le bus
            </button>

            <button
              className={`${input} text-error`}
              onClick={() => removeBus(selected)}
            >
              Supprimer
            </button>
          </div>
        </Modal>
      )}

      {/* VISUALISATION PHOTO PLEIN ÉCRAN */}
      {viewPhoto && (
        <div
          className="fixed inset-0 z-[120] flex items-center justify-center bg-black/90 p-4 animate-[fadeIn_.2s_ease-out]"
          onClick={() => setViewPhoto(null)}
        >
          <button
            type="button"
            onClick={() => setViewPhoto(null)}
            className="absolute right-5 top-5 text-4xl text-white transition hover:scale-110"
          >
            ×
          </button>

          <img
            src={viewPhoto}
            alt="Photo agrandie du bus"
            className="max-h-[85vh] max-w-full rounded-xl object-contain"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </Layout>
  );
}
