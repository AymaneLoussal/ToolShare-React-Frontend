import ReservationStatusBadge from '../reservations/ReservationStatusBadge'
import { displayName, formatDate } from './managerUtils'

export const inputClass = 'mt-2 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm'
export const buttonClass = 'rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white disabled:opacity-50'
export const secondaryClass = 'rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold disabled:opacity-50'

export function Pagination({ page, pages, setPage }) {
  if (pages <= 1 && page <= 1) return null
  return <nav aria-label="Pagination" className="mt-6 flex items-center justify-between gap-3"><button className={secondaryClass} disabled={page <= 1} onClick={() => setPage(page - 1)}>Précédent</button><span className="text-sm">Page {page} sur {pages}</span><button className={secondaryClass} disabled={page >= pages} onClick={() => setPage(page + 1)}>Suivant</button></nav>
}
export function Dialog({ title, children, onClose }) {
  return <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4"><div role="dialog" aria-modal="true" aria-label={title} className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl"><h2 className="text-xl font-bold">{title}</h2>{children}<button type="button" className={`${secondaryClass} mt-4`} onClick={onClose}>Fermer</button></div></div>
}
export function ReservationSummary({ reservation, children }) {
  return <article className="rounded-xl border border-slate-200 bg-white p-5"><div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="font-semibold">{displayName(reservation.materiel)}</h2><p className="text-sm text-slate-600">{displayName(reservation.utilisateur)}</p></div><ReservationStatusBadge status={reservation.statut} /></div><p className="mt-3 text-sm text-slate-600">Du {formatDate(reservation.dateDebut)} au {formatDate(reservation.dateFin)}</p>{children}</article>
}
