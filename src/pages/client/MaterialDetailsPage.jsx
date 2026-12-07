import { useQuery } from '@tanstack/react-query'
import { Link, useParams } from 'react-router-dom'
import { getMaterial, getStores } from '../../services/catalogService'
import QueryState from '../../components/catalog/QueryState'
import Availability from '../../components/catalog/Availability'
import { storeName } from '../../components/catalog/storeName'
import { useAuth } from '../../hooks/useAuth'
import { isDemoUser } from '../../utils/isDemoUser'
import ReservationForm from '../../components/reservations/ReservationForm'
export default function MaterialDetailsPage() {
  const { user } = useAuth()
  const { id } = useParams()
  const material = useQuery({ queryKey: ['material', id], queryFn: () => getMaterial(id) })
  const stores = useQuery({ queryKey: ['stores'], queryFn: getStores })
  return <QueryState query={material}><QueryState query={stores}><Link to="/client/materiels" className="text-sm font-semibold text-primary">← Retour au catalogue</Link><article className="mt-5 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8"><Availability available={material.data?.disponible} /><p className="mt-6 text-sm font-semibold text-slate-500">{material.data?.reference}</p><h1 className="mt-1 text-3xl font-bold">{material.data?.nom}</h1><p className="mt-5 text-slate-600">{material.data?.description || 'Aucune description renseignée.'}</p><p className="mt-6 text-sm text-slate-600">Magasin : {storeName(material.data?.magasin, stores.data)}</p><ReservationForm readOnly={isDemoUser(user)} key={id} material={material.data} store={storeName(material.data?.magasin, stores.data)} /></article></QueryState></QueryState>
}
