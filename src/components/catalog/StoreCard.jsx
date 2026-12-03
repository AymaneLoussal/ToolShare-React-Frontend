import { MapPin, ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function StoreCard({ store }) {
  return <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"><div className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-primary"><MapPin size={21} /></div><h2 className="text-lg font-semibold">{store.nom}</h2><p className="mt-2 text-sm text-slate-500">{store.localisation || 'Localisation non renseignée'}</p><Link className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-primary" to={`/client/magasins/${store._id}`}>Voir le magasin <ArrowRight size={16} /></Link></article>
}
