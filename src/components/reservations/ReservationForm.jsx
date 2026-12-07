import { useRef, useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { checkAvailability, createReservation, invalidateReservationQueries, reservationError } from '../../services/reservationService'

export default function ReservationForm({ material, store, readOnly = false }) {
  const [date, setDate] = useState('')
  const [duration, setDuration] = useState('')
  const [error, setError] = useState('')
  const [checked, setChecked] = useState(null)
  const [success, setSuccess] = useState(false)
  const checking = useRef(false)
  const submitting = useRef(false)
  const version = useRef(0)
  const client = useQueryClient()
  const availability = useMutation({ mutationFn: checkAvailability })
  const creation = useMutation({ mutationFn: createReservation, onSuccess: async () => { await invalidateReservationQueries(client); setSuccess(true) } })
  function change(setter, value) { version.current += 1; setter(value); setChecked(null); setError(''); availability.reset(); creation.reset() }
  async function verify(event) {
    event.preventDefault()
    if (checking.current || submitting.current) return
    const start = new Date(date)
    const hours = Number(duration)
    if (!date || !Number.isFinite(start.getTime()) || start.getTime() <= Date.now()) { setError('Choisissez une date de début future.'); return }
    if (!duration || !Number.isFinite(hours) || hours <= 0) { setError('Indiquez une durée positive en heures.'); return }
    const payload = { magasin: typeof material.magasin === 'object' ? material.magasin?._id : material.magasin, materiel: material._id, dateDebut: start.toISOString(), dureeHeures: hours }
    if (!payload.magasin) { setError('Le magasin associé à ce matériel est indisponible.'); return }
    const requestVersion = version.current
    checking.current = true; setError(''); setChecked(null)
    try { const result = await availability.mutateAsync(payload); if (requestVersion === version.current) setChecked({ result, payload }) }
    catch (err) { if (requestVersion === version.current) setError(reservationError(err)) }
    finally { checking.current = false }
  }
  async function confirm() {
    if (readOnly || !checked?.result.disponible || submitting.current) return
    if (new Date(checked.payload.dateDebut).getTime() <= Date.now()) { setChecked(null); setError('Choisissez une date de début future.'); return }
    submitting.current = true; setError('')
    try { await creation.mutateAsync(checked.payload) } catch (err) { setError(reservationError(err)); if (err.response?.status === 409) setChecked(null) } finally { submitting.current = false }
  }
  if (success) return <div role="status" className="mt-6 rounded-xl bg-green-50 p-5 text-green-800">Réservation confirmée. <Link className="font-semibold underline" to="/client/reservations">Voir mes réservations</Link></div>
  return <section className="mt-8 border-t border-slate-200 pt-6"><h2 className="text-xl font-bold">{readOnly ? 'Vérifier un créneau' : 'Réserver ce matériel'}</h2>{readOnly && <p className="mt-2 rounded-lg bg-blue-50 p-3 text-sm text-blue-800">Mode démonstration : vous pouvez vérifier la disponibilité, mais aucune réservation ne sera créée.</p>}<p className="mt-2 text-sm text-slate-600">{material.nom} · {store}</p><form onSubmit={verify} noValidate className="mt-5 grid gap-4 sm:grid-cols-2"><label className="text-sm font-medium">Date et heure de début<input type="datetime-local" value={date} onChange={(event) => change(setDate, event.target.value)} className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2.5" /></label><label className="text-sm font-medium">Durée en heures<input type="number" min="0" step="any" value={duration} onChange={(event) => change(setDuration, event.target.value)} className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2.5" /></label><div className="sm:col-span-2"><button disabled={availability.isPending || creation.isPending} className="rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-white disabled:opacity-50" type="submit">{availability.isPending ? 'Vérification…' : 'Vérifier la disponibilité'}</button></div></form>{error && <p role="alert" className="mt-4 text-sm text-red-700">{error}</p>}{checked && !checked.result.disponible && <p role="status" className="mt-4 text-sm text-red-700">Ce matériel n’est pas disponible pour ce créneau.</p>}{checked?.result.disponible && <div className="mt-6 rounded-xl bg-blue-50 p-5"><h3 className="font-semibold">Récapitulatif de la réservation</h3><p className="mt-2 text-sm">{material.nom} · {store}</p><p className="mt-1 text-sm">Du {new Date(checked.result.dateDebut || checked.payload.dateDebut).toLocaleString('fr-FR')} au {checked.result.dateFin ? new Date(checked.result.dateFin).toLocaleString('fr-FR') : '—'} · {checked.payload.dureeHeures} h</p>{!readOnly && <button type="button" onClick={confirm} disabled={creation.isPending} className="mt-4 rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-white disabled:opacity-50">{creation.isPending ? 'Confirmation…' : 'Confirmer la réservation'}</button>}</div>}</section>
}
