import api from '../api/client'

const statuses = ['CONFIRMEE', 'EN_COURS', 'TERMINEE', 'ANNULEE']
export async function getAdminDashboard() {
  const get = (url, params) => api.get(url, { params }).then((response) => response.data)
  const [stores, users, materials, available, recent, ...counts] = await Promise.all([
    get('/magasins'), get('/users'), get('/materiels', { page: 1, limit: 1 }),
    get('/materiels', { page: 1, limit: 1, actif: true, disponible: true }),
    get('/reservations', { page: 1, limit: 5 }),
    ...statuses.map((statut) => get('/reservations', { page: 1, limit: 1, statut })),
  ])
  const first = await get('/reservations', { page: 1, limit: 100, statut: 'EN_COURS' })
  const rest = await Promise.all(Array.from({ length: Math.max(0, first.pagination.pages - 1) }, (_, index) => get('/reservations', { page: index + 2, limit: 100, statut: 'EN_COURS' })))
  const ongoing = [first, ...rest].flatMap((page) => page.reservations)
  return {
    metrics: { 'Magasins': stores.magasins.length, 'Magasins actifs': stores.magasins.filter((store) => store.actif).length, 'Matériels': materials.pagination.total, 'Matériels disponibles et actifs': available.pagination.total, 'Utilisateurs': users.users.length, 'Gestionnaires': users.users.filter((user) => user.role === 'GESTIONNAIRE').length, 'Réservations en cours': counts[1].pagination.total, 'Retours en retard': ongoing.filter((item) => new Date(item.dateFin).getTime() < Date.now()).length },
    statuses: statuses.map((name, index) => ({ name, total: counts[index].pagination.total })), recent: recent.reservations,
  }
}
