import { Menu } from 'lucide-react'
import { isDemoUser } from '../../utils/isDemoUser'
import { useAuth } from '../../hooks/useAuth'

export default function Header({ title, open, onOpen }) {
  const { logout, user } = useAuth()
  return <header className="flex min-h-20 flex-wrap items-center gap-3 py-3 border-b border-slate-200 bg-white px-6"><button type="button" className="lg:hidden" aria-label="Ouvrir le menu" aria-controls="navigation" aria-expanded={open} onClick={onOpen}><Menu /></button><strong>{title}</strong>{isDemoUser(user) && <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-800">Mode démonstration — Lecture seule</span>}<button type="button" onClick={logout} className="ml-auto rounded-lg px-3 py-2 text-sm font-semibold text-primary hover:bg-blue-50">Déconnexion</button></header>
}
