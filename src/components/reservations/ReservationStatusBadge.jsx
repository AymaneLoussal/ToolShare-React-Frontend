import { CheckCircle2, CircleHelp, Clock3, XCircle } from 'lucide-react'

const statuses = {
  CONFIRMEE: { label: 'Confirmée', icon: CheckCircle2, color: 'bg-blue-50 text-blue-700' },
  EN_COURS: { label: 'En cours', icon: Clock3, color: 'bg-amber-50 text-amber-700' },
  TERMINEE: { label: 'Terminée', icon: CheckCircle2, color: 'bg-green-50 text-green-700' },
  ANNULEE: { label: 'Annulée', icon: XCircle, color: 'bg-red-50 text-red-700' },
}

export default function ReservationStatusBadge({ status }) {
  const { label, icon: Icon, color } = statuses[status] || { label: status || 'Inconnu', icon: CircleHelp, color: 'bg-slate-100 text-slate-700' }
  return <span className={`inline-flex self-start items-center w-fit rounded-full px-3 py-1 gap-1.5 text-xs font-semibold ${color}`}><Icon size={14} aria-hidden="true" />{label}</span>
}
