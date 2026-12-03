export default function SessionStatus({ status, onRetry }) {
  if (status === 'loading') return <p role="status" className="p-8">Vérification de votre session…</p>
  return <div role="alert" className="p-8"><p>Impossible de vérifier votre session. Vérifiez votre connexion puis réessayez.</p><button type="button" onClick={onRetry} className="mt-4 rounded-lg bg-primary px-4 py-2 font-semibold text-white">Réessayer</button></div>
}
