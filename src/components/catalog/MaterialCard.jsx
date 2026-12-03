import { ArrowRight, Package } from 'lucide-react'
import { Link } from 'react-router-dom'

import { storeName } from './storeName'
import Availability from './Availability'
export default function MaterialCard({ material, stores }) {
  return <article className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"><div className="flex items-start justify-between gap-3"><div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-primary"><Package size={21} /></div><Availability available={material.disponible} /></div><p className="mt-5 text-xs font-semibold uppercase tracking-wide text-slate-500">{material.reference}</p><h2 className="mt-1 text-lg font-semibold">{material.nom}</h2><p className="mt-2 flex-1 text-sm text-slate-600">{material.description || 'Aucune description renseignée.'}</p><p className="mt-4 text-sm text-slate-500">{storeName(material.magasin, stores)}</p><Link className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-primary" to={`/client/materiels/${material._id}`}>Voir le matériel <ArrowRight size={16} /></Link></article>
}

