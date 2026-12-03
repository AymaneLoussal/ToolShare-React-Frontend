import { Boxes } from 'lucide-react'
import { Link, Outlet } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'

export default function PublicLayout() {
  const { status, logout } = useAuth()
  return <div className="min-h-screen bg-background"><header className="border-b border-slate-200 bg-white"><div className="mx-auto flex h-20 max-w-6xl items-center justify-between px-5"><Link to="/" className="flex items-center gap-2 text-xl font-bold"><Boxes className="text-primary" />ToolShare</Link>{status === 'authenticated' ? <button type="button" onClick={logout} className="text-sm font-semibold text-primary">Déconnexion</button> : <Link to="/connexion" className="text-sm font-semibold text-primary">Connexion</Link>}</div></header><main className="mx-auto max-w-6xl px-5 py-16"><Outlet /></main></div>
}
