import { useRef, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import QueryState from '../../components/catalog/QueryState'
import { Dialog, Pagination, ReservationSummary, buttonClass, inputClass, secondaryClass } from '../../components/manager/ManagerUI'
import { displayName, formatDate } from '../../components/manager/managerUtils'
import { allPages, invalidateManager, managerError, managerMaterials, managerReservations, reservationAction } from '../../services/managerService'

export default function ManagerReservationsPage() {
  const [draft, setDraft] = useState({ statut: '', materiel: '', du: '', au: '' })
  const [filters, setFilters] = useState({})
  const [filterError, setFilterError] = useState('')
  const [page, setPage] = useState(1)
  const [details, setDetails] = useState(null)
  const [action, setAction] = useState(null)
  const [condition, setCondition] = useState('BON')
  const [error, setError] = useState('')
  const busy = useRef(false)
  const client = useQueryClient()
  const list = useQuery({ queryKey: ['manager', 'reservations', page, filters], queryFn: () => managerReservations({ page, limit: 12, ...filters }) })
  const materials = useQuery({ queryKey: ['manager', 'all-materials'], queryFn: () => allPages(managerMaterials, 'materiels') })
  const mutation = useMutation({ mutationFn: reservationAction, onSuccess: async () => { await invalidateManager(client); setAction(null); setDetails(null) } })
  function apply(event) {
    event.preventDefault()
    if (draft.du && draft.au && new Date(draft.du) >= new Date(draft.au)) { setFilterError('La date de début doit précéder la date de fin.'); return }
    setFilterError(''); setPage(1)
    setFilters({ ...(draft.statut && { statut: draft.statut }), ...(draft.materiel && { materiel: draft.materiel }), ...(draft.du && { du: new Date(draft.du).toISOString() }), ...(draft.au && { au: new Date(draft.au).toISOString() }) })
  }
  async function execute() {
    if (busy.current) return
    busy.current = true; setError('')
    try { await mutation.mutateAsync({ id: action.item._id, action: action.type, condition }) } catch (err) { setError(managerError(err)) } finally { busy.current = false }
  }
  return <><h1 className="text-3xl font-bold">Réservations</h1><p className="mt-2 text-slate-600">Réservations de votre magasin.</p><form onSubmit={apply} className="mt-6 grid gap-4 rounded-xl border border-slate-200 bg-white p-5 sm:grid-cols-2 lg:grid-cols-4"><label className="text-sm font-medium">Statut<select className={inputClass} value={draft.statut} onChange={(e) => setDraft({ ...draft, statut: e.target.value })}><option value="">Tous</option><option value="CONFIRMEE">Confirmée</option><option value="EN_COURS">En cours</option><option value="TERMINEE">Terminée</option><option value="ANNULEE">Annulée</option></select></label><label className="text-sm font-medium">Matériel<select className={inputClass} value={draft.materiel} disabled={materials.isPending || materials.isError} onChange={(e) => setDraft({ ...draft, materiel: e.target.value })}><option value="">Tous</option>{materials.data?.map((item) => <option key={item._id} value={item._id}>{item.nom} ({item.reference})</option>)}</select></label><label className="text-sm font-medium">Du<input type="datetime-local" className={inputClass} value={draft.du} onChange={(e) => setDraft({ ...draft, du: e.target.value })} /></label><label className="text-sm font-medium">Au<input type="datetime-local" className={inputClass} value={draft.au} onChange={(e) => setDraft({ ...draft, au: e.target.value })} /></label><button className={buttonClass}>Appliquer</button><p className="text-sm text-slate-600 sm:col-span-2">Les réservations chevauchant la période sont affichées.</p>{filterError && <p role="alert" className="text-sm text-red-700">{filterError}</p>}{materials.isError && <p role="alert" className="text-sm text-red-700">Impossible de charger les matériels. <button type="button" className="underline" onClick={() => materials.refetch()}>Réessayer</button></p>}</form><div className="mt-6"><QueryState query={list}>{list.data?.reservations.length ? <div className="space-y-3">{list.data.reservations.map((item) => <ReservationSummary key={item._id} reservation={item}><div className="mt-4 flex flex-wrap gap-2"><button className={secondaryClass} onClick={() => setDetails(item)}>Détails</button>{['CONFIRMEE', 'EN_COURS'].includes(item.statut) && <button className={buttonClass} onClick={() => { setError(''); setCondition('BON'); setAction({ item, type: item.statut === 'CONFIRMEE' ? 'remise' : 'retour' }) }}>{item.statut === 'CONFIRMEE' ? 'Remettre' : 'Enregistrer le retour'}</button>}</div></ReservationSummary>)}</div> : <p className="text-slate-600">Aucune réservation trouvée.</p>}<Pagination page={page} pages={list.data?.pagination.pages || 0} setPage={setPage} /></QueryState></div>{details && <Dialog title="Détails de la réservation" onClose={() => setDetails(null)}><dl className="mt-4 space-y-2 text-sm"><div><dt className="font-semibold">Matériel</dt><dd>{displayName(details.materiel)}</dd></div><div><dt className="font-semibold">Client</dt><dd>{displayName(details.utilisateur)} {details.utilisateur?.email || ''}</dd></div><div><dt className="font-semibold">Période</dt><dd>{formatDate(details.dateDebut)} — {formatDate(details.dateFin)}</dd></div><div><dt className="font-semibold">Sortie réelle</dt><dd>{formatDate(details.dateSortieReelle)}</dd></div><div><dt className="font-semibold">Retour réel</dt><dd>{formatDate(details.dateRetourReelle)}</dd></div><div><dt className="font-semibold">État constaté</dt><dd>{details.etatConstate || '—'}</dd></div></dl></Dialog>}{action && <Dialog title={action.type === 'remise' ? 'Confirmer la remise' : 'Confirmer le retour'} onClose={() => { if (!mutation.isPending) setAction(null) }}><p className="mt-4 text-sm">{displayName(action.item.materiel)} · {displayName(action.item.utilisateur)}</p>{action.type === 'retour' && <label className="mt-4 block text-sm font-medium">État constaté<select className={inputClass} value={condition} onChange={(e) => setCondition(e.target.value)}><option value="BON">Bon état</option><option value="ENDOMMAGE">Endommagé</option></select></label>}{error && <p role="alert" className="mt-3 text-red-700">{error}</p>}<button type="button" disabled={mutation.isPending} className={`${buttonClass} mt-4`} onClick={execute}>{mutation.isPending ? 'En cours…' : 'Confirmer'}</button></Dialog>}</>
}
