/* global jest, test, expect, beforeEach */
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MemoryRouter } from 'react-router-dom'
import { AuthContext } from '../src/context/AuthContext'
import ManagerPage from '../src/pages/manager/ManagerPage'
import ManagerMaterialsPage from '../src/pages/manager/ManagerMaterialsPage'
import ManagerReservationsPage from '../src/pages/manager/ManagerReservationsPage'
import ManagerIssuesPage from '../src/pages/manager/ManagerIssuesPage'
import api from '../src/api/client'

jest.mock('../src/api/client', () => ({ __esModule: true, default: { get: jest.fn(), post: jest.fn(), patch: jest.fn() } }))
const equipment = { _id: 'm1', nom: 'Perceuse', reference: 'P1', actif: true, disponible: true }
const reservation = { _id: 'r1', materiel: equipment, utilisateur: { nom: 'Client', email: 'client@example.test' }, statut: 'CONFIRMEE', dateDebut: '2020-01-01T10:00:00Z', dateFin: '2020-01-01T12:00:00Z' }
const response = (key, values, pages = 1, total = values.length) => ({ data: { [key]: values, pagination: { page: 1, pages, total } } })
function setup(element) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } })
  const invalidate = jest.spyOn(client, 'invalidateQueries')
  render(<QueryClientProvider client={client}><AuthContext.Provider value={{ user: { role: 'GESTIONNAIRE', magasin: 's1' } }}><MemoryRouter>{element}</MemoryRouter></AuthContext.Provider></QueryClientProvider>)
  return invalidate
}
beforeEach(() => { api.get.mockReset(); api.post.mockReset(); api.patch.mockReset() })

test('dashboard counts ongoing and overdue across pages', async () => {
  api.get.mockImplementation((url, { params } = {}) => {
    if (url === '/magasins/s1') return Promise.resolve({ data: { magasin: { nom: 'Centre' } } })
    if (url === '/materiels') return Promise.resolve(response('materiels', [], 1, params.disponible ? 80 : 150))
    if (params.statut === 'EN_COURS') return Promise.resolve(response('reservations', [{ ...reservation, _id: String(params.page), statut: 'EN_COURS' }], 2))
    return Promise.resolve(response('reservations', [reservation]))
  })
  setup(<ManagerPage />)
  expect(await screen.findByText('Magasin : Centre')).toBeInTheDocument()
  expect(screen.getByText('150')).toBeInTheDocument()
  expect(screen.getByText('80')).toBeInTheDocument()
  expect(screen.getAllByText('2')).toHaveLength(2)
  expect(api.get).toHaveBeenCalledWith('/reservations', { params: { statut: 'EN_COURS', page: 2, limit: 100 } })
})
test('equipment creation requires confirmation and refreshes queries', async () => {
  api.get.mockResolvedValue(response('materiels', [equipment]))
  api.post.mockResolvedValue({ data: { materiel: equipment } })
  const invalidate = setup(<ManagerMaterialsPage />)
  await userEvent.click(screen.getByRole('button', { name: 'Ajouter un matériel' }))
  await userEvent.type(screen.getByLabelText('Nom'), 'Scie')
  await userEvent.type(screen.getByLabelText('Référence'), 'S1')
  await userEvent.click(screen.getByRole('button', { name: 'Continuer' }))
  expect(api.post).not.toHaveBeenCalled()
  await userEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Confirmer' }))
  await waitFor(() => expect(api.post).toHaveBeenCalledWith('/materiels', { nom: 'Scie', reference: 'S1', description: '' }))
  await waitFor(() => expect(invalidate).toHaveBeenCalledWith({ queryKey: ['manager'] }))
})
test('return sends selected condition and reports conflict', async () => {
  api.get.mockImplementation((url) => Promise.resolve(url === '/materiels' ? response('materiels', [equipment]) : response('reservations', [{ ...reservation, statut: 'EN_COURS' }])))
  api.patch.mockRejectedValueOnce({ response: { status: 409, data: { message: 'Statut modifié' } } }).mockResolvedValue({ data: {} })
  const invalidate = setup(<ManagerReservationsPage />)
  await userEvent.click(await screen.findByRole('button', { name: 'Enregistrer le retour' }))
  await userEvent.selectOptions(screen.getByLabelText('État constaté'), 'ENDOMMAGE')
  await userEvent.click(screen.getByRole('button', { name: 'Confirmer' }))
  expect(await screen.findByRole('alert')).toHaveTextContent('Statut modifié')
  await userEvent.click(screen.getByRole('button', { name: 'Confirmer' }))
  await waitFor(() => expect(api.patch).toHaveBeenCalledWith('/reservations/r1/retour', { etatConstate: 'ENDOMMAGE' }))
  await waitFor(() => expect(invalidate).toHaveBeenCalledWith({ queryKey: ['manager'] }))
})
test('manager filters reservations and confirms handover', async () => {
  api.get.mockImplementation((url) => Promise.resolve(url === '/materiels' ? response('materiels', [equipment]) : response('reservations', [reservation])))
  api.patch.mockResolvedValue({ data: {} })
  setup(<ManagerReservationsPage />)
  await screen.findByRole('option', { name: 'Perceuse (P1)' })
  await userEvent.selectOptions(screen.getByLabelText('Statut'), 'CONFIRMEE')
  await userEvent.selectOptions(screen.getByLabelText('Matériel'), 'm1')
  await userEvent.click(screen.getByRole('button', { name: 'Appliquer' }))
  await waitFor(() => expect(api.get).toHaveBeenCalledWith('/reservations', { params: { page: 1, limit: 12, statut: 'CONFIRMEE', materiel: 'm1' } }))
  await userEvent.click(await screen.findByRole('button', { name: 'Remettre' }))
  expect(api.patch).not.toHaveBeenCalled()
  await userEvent.click(screen.getByRole('button', { name: 'Confirmer' }))
  await waitFor(() => expect(api.patch).toHaveBeenCalledWith('/reservations/r1/remise', undefined))
})
test('shows overdue API data and historical damage with current availability', async () => {
  api.get.mockImplementation((url) => Promise.resolve(url === '/mouvements/retards' ? { data: { emprunts: [{ ...reservation, statut: 'EN_COURS' }] } } : url === '/materiels' ? response('materiels', [{ ...equipment, disponible: false }]) : response('reservations', [{ ...reservation, statut: 'TERMINEE', etatConstate: 'ENDOMMAGE' }])))
  setup(<ManagerIssuesPage />)
  expect(await screen.findByText('État actuel : indisponible')).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Remettre en service' })).toBeInTheDocument()
  expect(api.get).toHaveBeenCalledWith('/mouvements/retards')
})
