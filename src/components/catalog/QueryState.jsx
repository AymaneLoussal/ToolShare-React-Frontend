export default function QueryState({ query, children }) {
  if (query.isPending) return <p role="status" className="py-8 text-slate-600">Chargement…</p>
  if (query.isError) return <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-5 text-red-800"><p>{query.error?.userMessage || 'Impossible de charger les données. Veuillez réessayer.'}</p><button type="button" onClick={() => query.refetch()} className="mt-3 font-semibold underline">Réessayer</button></div>
  return children
}
