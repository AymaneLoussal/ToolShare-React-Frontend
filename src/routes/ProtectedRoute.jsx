import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import SessionStatus from '../components/common/SessionStatus'

export default function ProtectedRoute({ role }) {
  const { status, user, retrySession } = useAuth()
  const location = useLocation()
  if (status === 'loading' || status === 'error') return <SessionStatus status={status} onRetry={retrySession} />
  if (status !== 'authenticated' || !user) return <Navigate to="/connexion" state={{ from: location }} replace />
  if (user.role !== role) return <Navigate to="/403" replace />
  return <Outlet />
}
