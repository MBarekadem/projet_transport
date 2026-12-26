import { card } from './Layout';

const paths = {
  bus: 'M5 17V6a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v11H5zM5 11h14M8 17v2M16 17v2M8 14h.01M16 14h.01',
  check: 'M20 6 9 17l-5-5',
  route: 'M6 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM18 9a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM8 17h7a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h7',
  outil: 'M14.7 6.3a4 4 0 0 0-5.4 5.4L4 17v3h3l5.3-5.3a4 4 0 0 0 5.4-5.4L15 12l-3-3 2.7-2.7z',
  voir: 'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
  modifier: 'M4 20h4L19 9l-4-4L4 16v4zM13 7l4 4',
  supprimer: 'M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3',
};

export const Icon = ({ name, className = 'h-4 w-4' }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={paths[name]} />
  </svg>
);

const status = {
  available: ['Disponible', 'bg-green-500'],
  in_service: ['En service', 'bg-blue-500'],
  maintenance: ['Maintenance', 'bg-orange-500'],
  inactive: ['Inactif', 'bg-gray-400'],
};

export function BusStats({ list }) {
  const count = (s) => list.filter((b) => b.status === s).length;
  const stats = [
    ['Total des bus', list.length, 'bus', 'bg-slate-100 text-slate-700'],
    ['Disponibles', count('available'), 'check', 'bg-green-50 text-green-600'],
    ['En service', count('in_service'), 'route', 'bg-blue-50 text-blue-600'],
    ['Maintenance', count('maintenance'), 'outil', 'bg-orange-50 text-orange-600'],
  ];
  return (
    <div className="grid grid-cols-2 gap-space-md xl:grid-cols-4">
      {stats.map(([label, value, icon, color]) => (
        <div key={label} className={`${card} flex items-center gap-4`}>
          <span className={`rounded-2xl p-3 ${color}`}><Icon name={icon} className="h-6 w-6" /></span>
          <div>
            <p className="text-2xl font-semibold">{value}</p>
            <p className="text-sm text-on-surface-variant">{label}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

export function BusCards({ buses, onView, onEdit, onDelete }) {
  return (
    <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
      {buses.map((b) => {
        const [label, dot] = status[b.status] || status.inactive;
        const d = b.assignedDriver;
        const driver = !d ? 'Non affecté' : typeof d === 'string' ? 'Chauffeur affecté' : `${d.prenom || ''} ${d.nom || ''}`;
        return (
          <article key={b._id} className="overflow-hidden rounded-2xl border border-outline-variant/40 bg-surface transition duration-300 hover:-translate-y-1 hover:shadow-xl">
            <button type="button" onClick={() => onView(b)} className="relative block aspect-[16/9] w-full overflow-hidden bg-surface-container-low">
              {b.photos?.[0]
                ? <img src={b.photos[0]} alt={b.label} className="h-full w-full object-cover" />
                : <span className="flex h-full items-center justify-center text-on-surface-variant"><Icon name="bus" className="h-12 w-12" /></span>}
              <span className="absolute left-3 top-3 flex items-center gap-2 rounded-full bg-white/90 px-3 py-1 text-xs font-medium text-gray-800">
                <span className={`h-2 w-2 rounded-full ${dot}`} />{label}
              </span>
            </button>
            <div className="p-4">
              <p className="text-lg font-semibold">{b.label}</p>
              <p className="text-sm text-on-surface-variant">{b.registrationNumber} · {b.capacity} places</p>
              <p className="mt-2 text-sm">{driver}</p>
              <div className="mt-4 flex justify-between border-t border-outline-variant/30 pt-3 text-sm font-medium">
                {[['voir', 'Détails', 'text-primary', onView], ['modifier', 'Modifier', 'text-primary', onEdit], ['supprimer', 'Supprimer', 'text-red-500', onDelete]].map(([icon, text, color, action]) => (
                  <button key={icon} type="button" onClick={() => action(b)} className={`flex items-center gap-1.5 rounded-lg px-2 py-1 transition hover:bg-surface-container-low ${color}`}>
                    <Icon name={icon} />{text}
                  </button>
                ))}
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}

export function BusTable({ buses, onView, onEdit, onDelete }) {
  const actions = [['voir', 'Détails', 'text-primary', onView], ['modifier', 'Modifier', 'text-primary', onEdit], ['supprimer', 'Supprimer', 'text-red-500', onDelete]];
  return (
    <div className="overflow-x-auto rounded-2xl border border-outline-variant/40">
      <table className="w-full min-w-[850px] text-left">
        <thead className="bg-surface-container-low text-xs uppercase text-on-surface-variant">
          <tr>{['Bus', 'Numéro', 'Places', 'Chauffeur', 'Statut', 'Actions'].map((h) => <th key={h} className="p-4 font-medium">{h}</th>)}</tr>
        </thead>
        <tbody>
          {buses.map((b) => {
            const [label, dot] = status[b.status] || status.inactive;
            const d = b.assignedDriver;
            const driver = !d ? 'Non affecté' : typeof d === 'string' ? 'Chauffeur affecté' : `${d.prenom || ''} ${d.nom || ''}`;
            return (
              <tr key={b._id} className="border-t border-outline-variant/30 transition-colors hover:bg-surface-container-low">
                <td className="p-4">
                  <div className="flex items-center gap-3">
                    {b.photos?.[0]
                      ? <img src={b.photos[0]} alt="" className="h-12 w-16 rounded-lg object-cover" />
                      : <span className="flex h-12 w-16 items-center justify-center rounded-lg bg-surface-container-low"><Icon name="bus" className="h-6 w-6" /></span>}
                    <span className="font-semibold">{b.label}</span>
                  </div>
                </td>
                <td className="p-4">{b.registrationNumber}</td>
                <td className="p-4">{b.capacity}</td>
                <td className="p-4">{driver}</td>
                <td className="p-4">
                  <span className="inline-flex items-center gap-2 whitespace-nowrap text-sm"><span className={`h-2 w-2 rounded-full ${dot}`} />{label}</span>
                </td>
                <td className="p-4">
                  <div className="flex gap-1">
                    {actions.map(([icon, text, color, action]) => (
                      <button key={icon} type="button" title={text} aria-label={text} onClick={() => action(b)} className={`rounded-lg p-2 transition hover:bg-surface-container-low hover:scale-110 ${color}`}>
                        <Icon name={icon} className="h-5 w-5" />
                      </button>
                    ))}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}