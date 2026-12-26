import { useState } from 'react';
import Layout, { useStored, card, input } from './Layout';

const seed = [
  { id: 'CMP-4092', texte: 'Panne de climatisation, ligne 20 (TN-089)', priorite: 'Urgente', statut: 'Ouverte' },
  { id: 'CMP-4089', texte: 'Arrêt El Menzah 6 non desservi le matin', priorite: 'Normale', statut: 'En cours' },
  { id: 'CMP-4084', texte: 'Calibrage du lecteur TUN_PASS à Place Barcelone', priorite: 'Normale', statut: 'Résolue' },
];
const statuts = ['Ouverte', 'En cours', 'Résolue'];

export default function Reclamations() {
  const [list, setList] = useStored('reclamations', seed);
  const [filter, setFilter] = useState('Toutes');
  const [q, setQ] = useState('');
  const shown = list.filter((r) =>
    (filter === 'Toutes' || r.statut === filter) && `${r.id} ${r.texte}`.toLowerCase().includes(q.toLowerCase()));

  return (
    <Layout title="Réclamations">
      <div className="flex flex-wrap gap-space-sm">
        {['Toutes', ...statuts].map((s) => (
          <button key={s} onClick={() => setFilter(s)} className={`px-space-md py-space-sm rounded-lg ${filter === s ? 'bg-primary text-on-primary' : 'bg-surface-container-low'}`}>
            {s} ({s === 'Toutes' ? list.length : list.filter((r) => r.statut === s).length})
          </button>
        ))}
        <input className={input} placeholder="Rechercher..." value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      {shown.map((r) => (
        <article key={r.id} className={`${card} flex flex-wrap items-center justify-between gap-space-md`}>
          <div>
            <span className="text-on-surface-variant">#{r.id}</span>
            <span className={`ml-space-sm px-space-sm rounded-full ${r.priorite === 'Urgente' ? 'bg-error-container text-on-error-container' : 'bg-surface-container-high'}`}>{r.priorite}</span>
            <p className="font-title-md text-title-md">{r.texte}</p>
          </div>
          <select aria-label="Statut" className={input} value={r.statut}
            onChange={(e) => setList(list.map((x) => (x.id === r.id ? { ...x, statut: e.target.value } : x)))}>
            {statuts.map((s) => <option key={s}>{s}</option>)}
          </select>
        </article>
      ))}
      {!shown.length && <p>Aucune réclamation trouvée.</p>}
    </Layout>
  );
}