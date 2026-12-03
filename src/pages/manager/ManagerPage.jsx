import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { getStore } from '../../services/catalogService'
import { allPages, managerMaterials, managerReservations } from '../../services/managerService'
import QueryState from '../../components/catalog/QueryState'
import { ReservationSummary } from '../../components/manager/ManagerUI'

export default function ManagerPage() {
  const { user } = useAuth()
  const storeId = typeof user.magasin === 'object' ? user.magasin._id : user.magasin
  const dashboard = useQuery({ queryKey: ['manager', 'dashboard', storeId], queryFn: async () => {
    const [store, total, available, ongoing, recent] = await Promise.all([
      getStore(storeId), managerMaterials({ page: 1, limit: 1 }), managerMaterials({ page: 1, limit: 1, actif: true, disponible: true }),
      allPages(managerReservations, 'reservations', { statut: 'EN_COURS' }), managerReservations({ page: 1, limit: 5 }),
    ])
    return { store, total: total.pagination.total, available: available.pagination.total, ongoing, overdue: ongoing.filter((item) => new Date(item.dateFin).getTime() < Date.now()).length, recent: recent.reservations }
  } })
  return <QueryState query={dashboard}><h1 className="text-3xl font-bold">Tableau de bord</h1><p className="mt-2 text-slate-600">Magasin : {dashboard.data?.store?.nom}</p><div className="mt-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{[['Matériels', dashboard.data?.total], ['Disponibles et actifs', dashboard.data?.available], ['Réservations en cours', dashboard.data?.ongoing.length], ['Retours en retard', dashboard.data?.overdue]].map(([label, value]) => <div key={label} className="rounded-xl border border-slate-200 bg-white p-5"><p className="text-sm text-slate-600">{label}</p><p className="mt-2 text-3xl font-bold">{value}</p></div>)}</div><div className="mt-10 flex flex-wrap items-center justify-between gap-3"><h2 className="text-xl font-bold">Réservations récentes</h2><Link className="font-semibold text-primary underline" to="/gestionnaire/reservations">Tout voir</Link></div><div className="mt-4 space-y-3">{dashboard.data?.recent.length ? dashboard.data.recent.map((item) => <ReservationSummary key={item._id} reservation={item} />) : <p className="text-slate-600">Aucune réservation.</p>}</div></QueryState>
}
