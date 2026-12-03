import { useQuery } from '@tanstack/react-query'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import QueryState from '../../components/catalog/QueryState'
import { ReservationSummary } from '../../components/manager/ManagerUI'
import { getAdminDashboard } from '../../services/adminService'

export default function AdminPage() {
  const query = useQuery({ queryKey: ['admin', 'dashboard'], queryFn: getAdminDashboard })
  return <><h1 className="text-3xl font-bold">Espace administrateur</h1><QueryState query={query}>{query.data && <><h2 className="mt-4 text-xl font-semibold">Tableau de bord global</h2><div className="mt-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{Object.entries(query.data.metrics).map(([label, value]) => <div key={label} className="rounded-xl border border-slate-200 bg-white p-5"><p className="text-sm text-slate-600">{label}</p><p className="mt-2 text-3xl font-bold">{value}</p></div>)}</div><section className="mt-10"><h2 className="text-xl font-bold">Réservations par statut</h2><div className="mt-4 h-64 rounded-xl border border-slate-200 bg-white p-4"><ResponsiveContainer width="100%" height="100%"><BarChart data={query.data.statuses}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="name" /><YAxis allowDecimals={false} /><Tooltip /><Bar dataKey="total" fill="#2563eb" /></BarChart></ResponsiveContainer></div><ul className="mt-3 flex flex-wrap gap-4 text-sm">{query.data.statuses.map((item) => <li key={item.name}>{item.name} : {item.total}</li>)}</ul></section><section className="mt-10"><h2 className="text-xl font-bold">Réservations récentes</h2><div className="mt-4 space-y-3">{query.data.recent.length ? query.data.recent.map((item) => <ReservationSummary key={item._id} reservation={item} />) : <p>Aucune réservation.</p>}</div></section></>}</QueryState></>
}
