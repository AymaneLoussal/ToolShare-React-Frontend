import { Boxes, X } from 'lucide-react'
import { Link, NavLink } from 'react-router-dom'

export default function Sidebar({ title, path, open, onClose }) {
  return <>
    {open && <button type="button" className="fixed inset-0 z-30 bg-black/50 lg:hidden" aria-label="Fermer le menu" onClick={onClose} />}
    <aside id="navigation" className={`fixed inset-y-0 left-0 z-40 w-64 bg-sidebar p-6 text-white transition-transform lg:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-full'}`}>
      <div className="flex justify-between"><Link to="/" className="flex items-center gap-2 text-xl font-bold"><Boxes />ToolShare</Link><button type="button" className="lg:hidden" aria-label="Fermer le menu" onClick={onClose}><X /></button></div>
      <p className="mt-12 text-xs font-semibold uppercase tracking-widest text-slate-400">{title}</p>
      <nav aria-label="Navigation principale" className="mt-5 space-y-1">{[{ to: path, label: 'Accueil', end: true }, ...(path === '/administrateur' ? [{ to: '/administrateur/magasins', label: 'Magasins' }, { to: '/administrateur/utilisateurs', label: 'Utilisateurs' }, { to: '/administrateur/affectations', label: 'Affectations' }, { to: '/administrateur/reservations', label: 'Réservations' }] : []), ...(path === '/client' ? [{ to: '/client/magasins', label: 'Magasins' }, { to: '/client/materiels', label: 'Catalogue matériel' }, { to: '/client/reservations', label: 'Mes réservations' }] : []), ...(path === '/gestionnaire' ? [{ to: '/gestionnaire/materiels', label: 'Matériels' }, { to: '/gestionnaire/reservations', label: 'Réservations' }, { to: '/gestionnaire/retards', label: 'Retards et dommages' }] : [])].map((item) => <NavLink key={item.to} onClick={onClose} to={item.to} end={item.end} className={({ isActive }) => `block rounded-lg px-4 py-3 text-sm font-semibold ${isActive ? 'bg-primary text-white' : 'text-slate-300 hover:bg-slate-800'}`}>{item.label}</NavLink>)}</nav>
    </aside>
  </>
}
