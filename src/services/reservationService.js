import api from '../api/client'

export async function checkAvailability(params) { const { data } = await api.get('/reservations/disponibilite', { params }); return data }
export async function createReservation(payload) { const { data } = await api.post('/reservations', payload); return data.reservation }
export async function getMyReservations(params) { const { data } = await api.get('/reservations/mes-reservations', { params }); return data }
export async function getReservationMaterials() {
  const materials = new Map()
  let page = 1
  let pages
  do {
    const result = await getMyReservations({ page, limit: 100 })
    for (const { materiel } of result.reservations) {
      if (materiel?._id) materials.set(materiel._id, materiel)
    }
    pages = result.pagination.pages
    page += 1
  } while (page <= pages)
  return [...materials.values()].sort((a, b) => (a.nom || a.reference || '').localeCompare(b.nom || b.reference || '', 'fr'))
}
export async function cancelReservation(id) { const { data } = await api.patch(`/reservations/${encodeURIComponent(id)}/annuler`); return data.reservation }

export function reservationError(error) {
  const status = error?.response?.status
  if (status === 409) return 'Ce créneau ou cette réservation a changé. Actualisez et réessayez.'
  if (status === 400 || status === 422) return 'Les données ou les dates indiquées ne sont pas valides.'
  return error?.userMessage || 'Impossible de contacter le serveur. Veuillez réessayer.'
}

export function invalidateReservationQueries(client) {
  return Promise.all(['reservations', 'materials', 'material', 'availability'].map((key) => client.invalidateQueries({ queryKey: [key] })))
}
