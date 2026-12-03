import { Menu } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'

export default function Header({ title, open, onOpen }) {
  const { logout } = useAuth()
  return <header className="flex h-20 items-center gap-4 border-b border-slate-200 bg-white px-6"><button type="button" className="lg:hidden" aria-label="Ouvrir le menu" aria-controls="navigation" aria-expanded={open} onClick={onOpen}><Menu /></button><strong>{title}</strong><button type="button" onClick={logout} className="ml-auto rounded-lg px-3 py-2 text-sm font-semibold text-primary hover:bg-blue-50">Déconnexion</button></header>
}
