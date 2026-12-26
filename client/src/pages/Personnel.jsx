import { useState } from 'react';
import Layout, { useStored, card, input, primaryBtn } from './Layout';

const seed = [
  { id: 1, nom: 'Karim Ben Salah', tel: '20 000 001', permis: 'D-1001', ligne: 'Ligne 4', statut: 'En service' },
  { id: 2, nom: 'Amira Trabelsi', tel: '20 000 002', permis: 'D-1002', ligne: 'Ligne 12', statut: 'En service' },
  { id: 3, nom: 'Mehdi Jaziri', tel: '20 000 003', permis: 'D-1003', ligne: 'Ligne 18', statut: 'En repos' },
];
const empty = { nom: '', tel: '', permis: '', ligne: '', statut: 'En service' };
const fields = [['nom', 'Nom complet'], ['tel', 'Téléphone'], ['permis', 'N° de permis'], ['ligne', 'Ligne affectée']];

export default function Personnel() {
  const [list, setList] = useStored('chauffeurs', seed);
  const [form, setForm] = useState(null); // null = formulaire fermé
  const [q, setQ] = useState('');

  const save = (e) => {
    e.preventDefault();
    setList(form.id
      ? list.map((c) => (c.id === form.id ? form : c))
      : [...list, { ...form, id: Date.now() }]);
    setForm(null);
  };
  const remove = (c) => {
    if (window.confirm(`Supprimer ${c.nom} ?`)) setList(list.filter((x) => x.id !== c.id));
  };
  const shown = list.filter((c) => Object.values(c).join(' ').toLowerCase().includes(q.toLowerCase()));

  return (
    <Layout title="Personnel" action={<button className={primaryBtn} onClick={() => setForm(empty)}>Ajouter un chauffeur</button>}>
      {form && (
        <form onSubmit={save} className={`${card} grid gap-space-md sm:grid-cols-2`}>
          {fields.map(([key, label]) => (
            <label key={key} className="flex flex-col gap-space-xs">{label}
              <input className={input} required={key !== 'ligne'} value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
            </label>
          ))}
          <label className="flex flex-col gap-space-xs">Statut
            <select className={input} value={form.statut} onChange={(e) => setForm({ ...form, statut: e.target.value })}>
              <option>En service</option><option>En repos</option><option>En congé</option>
            </select>
          </label>
          <div className="flex items-end gap-space-sm">
            <button className={primaryBtn}>Enregistrer</button>
            <button type="button" className={input} onClick={() => setForm(null)}>Annuler</button>
          </div>
        </form>
      )}
      <section className={card}>
        <input className={`${input} mb-space-md w-full max-w-sm`} placeholder="Rechercher un chauffeur..." value={q} onChange={(e) => setQ(e.target.value)} />
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-surface-container-low text-on-surface-variant">
              <tr>{['Nom', 'Téléphone', 'Permis', 'Ligne', 'Statut', 'Actions'].map((h) => <th key={h} className="p-space-md">{h}</th>)}</tr>
            </thead>
            <tbody>
              {shown.map((c) => (
                <tr key={c.id} className="hover:bg-surface-container-low">
                  {[c.nom, c.tel, c.permis, c.ligne || '—', c.statut].map((v, i) => <td key={i} className="p-space-md">{v}</td>)}
                  <td className="p-space-md whitespace-nowrap">
                    <button className="mr-space-md text-primary" onClick={() => setForm(c)}>Modifier</button>
                    <button className="text-error" onClick={() => remove(c)}>Supprimer</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!shown.length && <p className="p-space-md">Aucun chauffeur trouvé.</p>}
      </section>
    </Layout>
  );
}