import RoleLayout from './RoleLayout'
import { useAuth } from '../hooks/useAuth'
export default function ManagerLayout() {
  const { user, logout } = useAuth()
  if (!user?.magasin) return <main className="p-8"><h1 className="text-xl font-bold">Espace gestionnaire</h1><p className="mt-2">Aucun magasin attribué. Contactez un administrateur pour accéder à votre espace.</p><button type="button" onClick={logout} className="mt-4 font-semibold text-primary underline">Se déconnecter</button></main>
  return <RoleLayout title="Espace gestionnaire" path="/gestionnaire" />
}
