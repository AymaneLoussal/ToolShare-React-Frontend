import { useRef, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import QueryState from '../../components/catalog/QueryState'
import { Dialog, Pagination, buttonClass, inputClass, secondaryClass } from '../../components/manager/ManagerUI'
import { invalidateManager, managerError, managerMaterials, materialAction, saveMaterial } from '../../services/managerService'

export default function ManagerMaterialsPage() {
  const [search, setSearch] = useState('')
  const [active, setActive] = useState('')
  const [available, setAvailable] = useState('')
  const [page, setPage] = useState(1)
  const [form, setForm] = useState(null)
  const [confirm, setConfirm] = useState(null)
  const [error, setError] = useState('')
  const busy = useRef(false)
  const client = useQueryClient()
  const params = { page, limit: 12, ...(search.trim() && { search: search.trim() }), ...(active && { actif: active }), ...(available && { disponible: available }) }
  const list = useQuery({ queryKey: ['manager', 'materials', params], queryFn: () => managerMaterials(params) })
  const mutation = useMutation({ mutationFn: (operation) => operation.type === 'save' ? saveMaterial(operation) : materialAction(operation), onSuccess: async () => { await invalidateManager(client); setForm(null); setConfirm(null) } })
  async function execute(operation) {
    if (busy.current) return
    busy.current = true; setError('')
    try { await mutation.mutateAsync(operation) } catch (err) { setError(managerError(err)) } finally { busy.current = false }
  }
  function submit(event) {
    event.preventDefault()
    if (!form.nom.trim() || !form.reference.trim()) { setError('Le nom et la référence sont obligatoires.'); return }
    setError(''); setConfirm({ type: 'save', id: form.id, payload: { nom: form.nom.trim(), reference: form.reference.trim(), description: form.description.trim() }, label: form.id ? 'Enregistrer les modifications' : 'Créer ce matériel' })
  }
  function change(setter, value) { setter(value); setPage(1) }
  return <><div className="flex flex-wrap items-center justify-between gap-4"><div><h1 className="text-3xl font-bold">Matériels</h1><p className="mt-2 text-slate-600">Gérez le matériel de votre magasin.</p></div><button className={buttonClass} onClick={() => { setError(''); setForm({ nom: '', reference: '', description: '' }) }}>Ajouter un matériel</button></div><div className="mt-6 grid gap-4 sm:grid-cols-3"><label className="text-sm font-medium">Recherche<input className={inputClass} maxLength={100} value={search} onChange={(e) => change(setSearch, e.target.value)} /></label><label className="text-sm font-medium">Statut<select className={inputClass} value={active} onChange={(e) => change(setActive, e.target.value)}><option value="">Tous</option><option value="true">Actif</option><option value="false">Désactivé</option></select></label><label className="text-sm font-medium">Disponibilité<select className={inputClass} value={available} onChange={(e) => change(setAvailable, e.target.value)}><option value="">Toutes</option><option value="true">Disponible</option><option value="false">Indisponible</option></select></label></div><div className="mt-6"><QueryState query={list}>{list.data?.materiels.length ? <div className="space-y-3">{list.data.materiels.map((item) => <article key={item._id} className="rounded-xl border border-slate-200 bg-white p-5"><div className="flex flex-wrap justify-between gap-3"><div><h2 className="font-semibold">{item.nom}</h2><p className="text-sm text-slate-600">{item.reference} · {item.actif ? (item.disponible ? 'Disponible' : 'Indisponible') : 'Désactivé'}</p><p className="mt-2 text-sm text-slate-600">{item.description}</p></div><div className="flex flex-wrap items-start gap-2"><button className={secondaryClass} onClick={() => { setError(''); setForm({ id: item._id, nom: item.nom, reference: item.reference, description: item.description || '' }) }}>Modifier</button>{item.actif && <><button className={secondaryClass} onClick={() => { setError(''); setConfirm({ id: item._id, action: item.disponible ? 'indisponible' : 'remise-en-service', label: item.disponible ? 'Rendre indisponible' : 'Remettre en service' }) }}>{item.disponible ? 'Rendre indisponible' : 'Remettre en service'}</button><button className={secondaryClass} onClick={() => { setError(''); setConfirm({ id: item._id, action: 'desactiver', label: 'Désactiver ce matériel' }) }}>Désactiver</button></>}</div></div></article>)}</div> : <p className="text-slate-600">Aucun matériel trouvé.</p>}<Pagination page={page} pages={list.data?.pagination.pages || 0} setPage={setPage} /></QueryState></div>{form && !confirm && <Dialog title={form.id ? 'Modifier le matériel' : 'Ajouter un matériel'} onClose={() => setForm(null)}><form onSubmit={submit} className="mt-4 space-y-4"><label className="block text-sm font-medium">Nom<input required maxLength={100} className={inputClass} value={form.nom} onChange={(e) => setForm({ ...form, nom: e.target.value })} /></label><label className="block text-sm font-medium">Référence<input required maxLength={50} className={inputClass} value={form.reference} onChange={(e) => setForm({ ...form, reference: e.target.value })} /></label><label className="block text-sm font-medium">Description<textarea className={inputClass} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></label>{error && <p role="alert" className="text-red-700">{error}</p>}<button className={buttonClass}>Continuer</button></form></Dialog>}{confirm && <Dialog title={confirm.label + ' ?'} onClose={() => { if (!mutation.isPending) { setConfirm(null); setError('') } }}><p className="mt-4 text-sm text-slate-600">Confirmez cette action.</p>{error && <p role="alert" className="mt-3 text-red-700">{error}</p>}<button type="button" className={`${buttonClass} mt-4`} disabled={mutation.isPending} onClick={() => execute(confirm)}>{mutation.isPending ? 'En cours…' : 'Confirmer'}</button></Dialog>}</>
}
