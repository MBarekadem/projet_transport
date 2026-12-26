import { useState } from 'react';
import Layout, { useStored, card, input, primaryBtn } from './Layout';

const seed = [
  { id: 1, numero: 'TN-104', modele: 'Mercedes Citaro', places: 90, chauffeur: 'Karim Ben Salah', statut: 'En service' },
  { id: 2, numero: 'TN-311', modele: 'MAN Lion’s City', places: 85, chauffeur: '', statut: 'Disponible' },
];
const empty = { numero: '', modele: '', places: '', chauffeur: '', statut: 'Disponible' };
const fields = [['numero', 'Numéro du bus', 'text'], ['modele', 'Modèle', 'text'], ['places', 'Nombre de places', 'number']];

export default function Bus() {
  const [list, setList] = useStored('bus', seed);
  const [drivers] = useStored('chauffeurs', []);
  const [form, setForm] = useState(null); // null = formulaire fermé
  const [q, setQ] = useState('');
  const [error, setError] = useState('');

  const open = (value) => { setForm(value); setError(''); };
  const save = (e) => {
    e.preventDefault();
    const numero = form.numero.trim().toUpperCase();
    if (list.some((b) => b.id !== form.id && b.numero === numero)) return setError('Ce numéro de bus existe déjà.');
    if (form.chauffeur && list.some((b) => b.id !== form.id && b.chauffeur === form.chauffeur))
      return setError('Ce chauffeur est déjà affecté à un autre bus.');
    const bus = { ...form, numero };
    setList(form.id ? list.map((b) => (b.id === form.id ? bus : b)) : [...list, { ...bus, id: Date.now() }]);
    open(null);
  };
  const remove = (bus) => {
    if (window.confirm(`Supprimer le bus ${bus.numero} ?`)) setList(list.filter((b) => b.id !== bus.id));
  };
  const shown = list.filter((b) => `${b.numero} ${b.modele} ${b.chauffeur} ${b.statut}`.toLowerCase().includes(q.toLowerCase()));
  const change = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  return (
    <Layout title="Bus" action={<button className={primaryBtn} onClick={() => open(empty)}>Ajouter un bus</button>}>
      {form && (
        <form onSubmit={save} className={`${card} grid gap-space-md sm:grid-cols-2`}>
          {fields.map(([key, label, type]) => (
            <label key={key} className="flex flex-col gap-space-xs">{label}
              <input className={input} required type={type} min={type === 'number' ? 1 : undefined} value={form[key]} onChange={change(key)} />
            </label>
          ))}
          <label className="flex flex-col gap-space-xs">Chauffeur
            <select className={input} value={form.chauffeur} onChange={change('chauffeur')}>
              <option value="">Aucun</option>
              {drivers.map((d) => <option key={d.id}>{d.nom}</option>)}
            </select>
          </label>
          <label className="flex flex-col gap-space-xs">Statut
            <select className={input} value={form.statut} onChange={change('statut')}>
              <option>Disponible</option><option>En service</option><option>En panne</option><option>En maintenance</option>
            </select>
          </label>
          <div className="flex items-end gap-space-sm">
            <button className={primaryBtn}>Enregistrer</button>
            <button type="button" className={input} onClick={() => open(null)}>Annuler</button>
          </div>
          {error && <p role="alert" className="text-error sm:col-span-2">{error}</p>}
        </form>
      )}
      <section className={card}>
        <input className={`${input} mb-space-md w-full max-w-sm`} placeholder="Rechercher un bus..." value={q} onChange={(e) => setQ(e.target.value)} />
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-surface-container-low text-on-surface-variant">
              <tr>{['Numéro', 'Modèle', 'Places', 'Chauffeur', 'Statut', 'Actions'].map((h) => <th key={h} className="p-space-md">{h}</th>)}</tr>
            </thead>
            <tbody>
              {shown.map((b) => (
                <tr key={b.id} className="hover:bg-surface-container-low">
                  {[b.numero, b.modele, b.places, b.chauffeur || '—', b.statut].map((v, i) => <td key={i} className="p-space-md">{v}</td>)}
                  <td className="p-space-md whitespace-nowrap">
                    <button className="mr-space-md text-primary" onClick={() => open(b)}>Modifier</button>
                    <button className="text-error" onClick={() => remove(b)}>Supprimer</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!shown.length && <p className="p-space-md">Aucun bus trouvé.</p>}
      </section>
    </Layout>
  );
}