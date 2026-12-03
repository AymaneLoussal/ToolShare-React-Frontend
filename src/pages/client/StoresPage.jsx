import { useQuery } from '@tanstack/react-query'
import { getStores } from '../../services/catalogService'
import StoreCard from '../../components/catalog/StoreCard'
import QueryState from '../../components/catalog/QueryState'

export default function StoresPage() {
  const stores = useQuery({ queryKey: ['stores'], queryFn: getStores })
  return <><h1 className="text-3xl font-bold">Nos magasins</h1><p className="mt-2 text-slate-600">Découvrez les magasins et leur matériel.</p><div className="mt-8"><QueryState query={stores}>{stores.data?.length ? <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{stores.data.map((store) => <StoreCard key={store._id} store={store} />)}</div> : <p className="text-slate-600">Aucun magasin disponible.</p>}</QueryState></div></>
}
