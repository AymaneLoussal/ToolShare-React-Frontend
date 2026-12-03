import { useRef, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import QueryState from '../../components/catalog/QueryState'
import { Dialog, ReservationSummary, buttonClass } from '../../components/manager/ManagerUI'
import { displayName, formatDate } from '../../components/manager/managerUtils'
import { allPages, invalidateManager, managerError, managerMaterials, managerOverdue, managerReservations, materialAction } from '../../services/managerService'

export default function ManagerIssuesPage() {
  const client = useQueryClient()
  const [selected, setSelected] = useState(null)
  const [error, setError] = useState('')
  const busy = useRef(false)
  const overdue = useQuery({ queryKey: ['manager', 'overdue'], queryFn: managerOverdue })
  const damaged = useQuery({ queryKey: ['manager', 'damaged'], queryFn: async () => {
    const [returns, materials] = await Promise.all([allPages(managerReservations, 'reservations', { statut: 'TERMINEE' }), allPages(managerMaterials, 'materiels')])
    const byId = new Map(materials.map((item) => [item._id, item]))
    return returns.filter((item) => item.etatConstate === 'ENDOMMAGE').map((item) => ({ ...item, currentMaterial: byId.get(item.materiel?._id) }))
  } })
  const restore = useMutation({ mutationFn: materialAction, onSuccess: async () => { await invalidateManager(client); setSelected(null) } })
  async function execute() {
    if (busy.current) return
    busy.current = true; setError('')
    try { await restore.mutateAsync({ id: selected._id, action: 'remise-en-service' }) } catch (err) { setError(managerError(err)) } finally { busy.current = false }
  }
  return <><h1 className="text-3xl font-bold">Retards et dommages</h1><h2 className="mt-8 text-xl font-bold">Retours en retard</h2><p className="mt-2 text-sm text-slate-600">Le serveur affiche au maximum 200 retours en retard.</p><div className="mt-4"><QueryState query={overdue}>{overdue.data?.length ? <div className="space-y-3">{overdue.data.map((item) => <ReservationSummary key={item._id} reservation={item} />)}</div> : <p className="text-slate-600">Aucun retour en retard.</p>}</QueryState></div><h2 className="mt-10 text-xl font-bold">Historique des retours endommagés</h2><p className="mt-2 text-sm text-slate-600">Les dommages sont ceux constatés au retour ; la disponibilité actuelle est indiquée séparément.</p><div className="mt-4"><QueryState query={damaged}>{damaged.data?.length ? <div className="space-y-3">{damaged.data.map((item) => <article key={item._id} className="rounded-xl border border-slate-200 bg-white p-5"><h3 className="font-semibold">{displayName(item.materiel)}</h3><p className="mt-2 text-sm text-slate-600">Retour constaté endommagé : {formatDate(item.dateRetourReelle)}</p><p className="mt-1 text-sm text-slate-600">État actuel : {!item.currentMaterial ? 'matériel introuvable' : !item.currentMaterial.actif ? 'désactivé' : item.currentMaterial.disponible ? 'disponible' : 'indisponible'}</p>{item.currentMaterial?.actif && !item.currentMaterial.disponible && <button className={`${buttonClass} mt-4`} onClick={() => { setError(''); setSelected(item.currentMaterial) }}>Remettre en service</button>}</article>)}</div> : <p className="text-slate-600">Aucun retour endommagé enregistré.</p>}</QueryState></div>{selected && <Dialog title="Confirmer la remise en service" onClose={() => { if (!restore.isPending) setSelected(null) }}><p className="mt-4 text-sm">{selected.nom}</p>{error && <p role="alert" className="mt-3 text-red-700">{error}</p>}<button className={`${buttonClass} mt-4`} disabled={restore.isPending} onClick={execute}>{restore.isPending ? 'En cours…' : 'Confirmer'}</button></Dialog>}</>
}
