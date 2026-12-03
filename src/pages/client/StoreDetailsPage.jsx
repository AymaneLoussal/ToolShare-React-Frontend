import { useQuery } from '@tanstack/react-query'
import { Link, useParams } from 'react-router-dom'
import { getStore } from '../../services/catalogService'
import QueryState from '../../components/catalog/QueryState'
import { MaterialListing } from './CataloguePage'

export default function StoreDetailsPage() {
  const { id } = useParams()
  const store = useQuery({ queryKey: ['store', id], queryFn: () => getStore(id) })
  return <QueryState query={store}><Link to="/client/magasins" className="text-sm font-semibold text-primary">? Tous les magasins</Link><h1 className="mt-5 text-3xl font-bold">{store.data?.nom}</h1><p className="mt-2 text-slate-600">{store.data?.localisation || 'Localisation non renseignée'}</p><h2 className="mb-5 mt-10 text-xl font-bold">Matériel du magasin</h2><MaterialListing key={id} storeId={id} /></QueryState>
}
