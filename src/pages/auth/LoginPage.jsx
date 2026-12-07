import { useState } from 'react'
import { Navigate } from 'react-router-dom'
import { Eye, EyeOff } from 'lucide-react'
import Card from '../../components/ui/Card'
import SessionStatus from '../../components/common/SessionStatus'
import { useAuth } from '../../hooks/useAuth'
import { rolePath } from '../../utils/roles'
import { demoEnabled } from '../../config/demo'

export default function LoginPage() {
  const { status, user, login, isLoggingIn, retrySession } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [visible, setVisible] = useState(false)
  const [error, setError] = useState('')
  if (status === 'loading' || status === 'error') return <SessionStatus status={status} onRetry={retrySession} />
  if (status === 'authenticated' && user) return <Navigate to={rolePath(user.role)} replace />

  async function submit(event) {
    event.preventDefault()
    const trimmedEmail = email.trim()
    if (!trimmedEmail || !password) { setError('Veuillez renseigner votre adresse e-mail et votre mot de passe.'); return }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) { setError('Veuillez saisir une adresse e-mail valide.'); return }
    setError('')
    try { await login({ email: trimmedEmail, motDePasse: password }) }
    catch (err) {
      setError(err.response?.status === 401 ? 'Adresse e-mail ou mot de passe incorrect.' : err.userMessage || 'Impossible de se connecter. Veuillez réessayer.')
    }
  }
  async function startDemo() {
    setError('')
    try { await login({ demo: true }) }
    catch { setError('La démonstration est momentanément indisponible.') }
  }
  const inputClass = 'mt-2 w-full rounded-lg border border-slate-300 px-3 py-3 outline-none focus:border-primary focus:ring-2 focus:ring-blue-100'
  return <div className="mx-auto max-w-lg"><Card><h1 className="text-2xl font-bold">Connexion</h1><p className="mt-3 text-slate-600">Connectez-vous à votre espace ToolShare.</p><form noValidate onSubmit={submit} className="mt-7 space-y-5">
    <div><label htmlFor="email" className="text-sm font-semibold">Adresse e-mail</label><input id="email" type="email" autoComplete="username" required value={email} onChange={(event) => setEmail(event.target.value)} className={inputClass} /></div>
    <div><label htmlFor="password" className="text-sm font-semibold">Mot de passe</label><div className="relative"><input id="password" type={visible ? 'text' : 'password'} autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} className={`${inputClass} pr-12`} /><button type="button" onClick={() => setVisible(!visible)} aria-label={visible ? 'Masquer le mot de passe' : 'Afficher le mot de passe'} aria-pressed={visible} className="absolute right-3 top-1/2 -translate-y-1/2 translate-y-1 text-slate-600">{visible ? <EyeOff size={20} /> : <Eye size={20} />}</button></div></div>
    {error && <p role="alert" className="text-sm text-danger">{error}</p>}
    <button type="submit" disabled={isLoggingIn} className="w-full rounded-lg bg-primary px-5 py-3 font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60">{isLoggingIn ? 'Connexion en cours…' : 'Se connecter'}</button>
  </form>{demoEnabled && <section className="mt-6 rounded-xl border border-blue-100 bg-blue-50 p-4"><h2 className="font-semibold">Découvrir ToolShare</h2><p className="mt-2 text-sm text-slate-600">Explorez le catalogue et les magasins en lecture seule, sans compte personnel.</p><button type="button" disabled={isLoggingIn} onClick={startDemo} className="mt-4 w-full rounded-lg border border-primary px-4 py-3 font-semibold text-primary hover:bg-blue-100 disabled:opacity-60">Essayer la démo</button></section>}</Card></div>
}
