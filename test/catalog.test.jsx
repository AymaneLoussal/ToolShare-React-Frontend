/* global jest, beforeEach, test, expect */
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import AuthProvider from '../src/context/AuthProvider'
import App from '../src/App'
import api from '../src/api/client'

jest.mock('../src/api/client', () => ({ __esModule: true, default: { get: jest.fn(), post: jest.fn() }, configureUnauthorizedHandler: jest.fn() }))
const stores = [{ _id: 'store1', nom: 'Magasin Centre', localisation: 'Rabat' }]
const material = { _id: 'mat1', reference: 'REF-01', nom: 'Perceuse', description: 'Pour les travaux', magasin: 'store1', disponible: true }
function setup(path, role = 'UTILISATEUR') {
  sessionStorage.setItem('toolshare.token', 'token')
  window.history.replaceState({}, '', path)
  api.get.mockImplementation((url, config) => {
    if (url === '/auth/me') return Promise.resolve({ data: { user: { role } } })
    if (url === '/magasins') return Promise.resolve({ data: { magasins: stores } })
    if (url === '/magasins/store1') return Promise.resolve({ data: { magasin: stores[0] } })
    if (url === '/materiels/mat1') return Promise.resolve({ data: { materiel: material } })
    if (url === '/materiels') return Promise.resolve({ data: { materiels: [material], pagination: { page: config.params.page, pages: 3, total: 30 } } })
    return Promise.reject(new Error('unexpected request'))
  })
  const client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } })
  render(<QueryClientProvider client={client}><AuthProvider><App /></AuthProvider></QueryClientProvider>)
}
beforeEach(() => { sessionStorage.clear(); api.get.mockReset(); api.post.mockReset() })

test('parcourt les magasins et affiche le matériel associé', async () => {
  setup('/client/magasins')
  expect(await screen.findByText('Rabat')).toBeInTheDocument()
  await userEvent.click(screen.getByRole('link', { name: 'Voir le magasin' }))
  expect(await screen.findByRole('heading', { name: 'Magasin Centre' })).toBeInTheDocument()
  expect(await screen.findByText('Perceuse')).toBeInTheDocument()
  expect(api.get).toHaveBeenCalledWith('/materiels', { params: { page: 1, limit: 12, magasin: 'store1' } })
})
test('affiche le catalogue et les détails du matériel', async () => {
  setup('/client/materiels')
  expect(await screen.findByText('REF-01')).toBeInTheDocument()
  expect(screen.getByText('Pour les travaux')).toBeInTheDocument()
  expect(screen.getAllByText('Magasin Centre')).toHaveLength(2)
  expect(screen.getAllByText('Disponible')).toHaveLength(2)
  await userEvent.click(screen.getByRole('link', { name: 'Voir le matériel' }))
  expect(await screen.findByRole('heading', { name: 'Perceuse' })).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Vérifier la disponibilité' })).toBeEnabled()
})
test('envoie les filtres documentés et réinitialise la pagination', async () => {
  setup('/client/materiels')
  await screen.findByText('REF-01')
  await userEvent.click(screen.getByRole('button', { name: 'Suivant' }))
  await screen.findByText('Page 2 sur 3')
  await userEvent.type(screen.getByLabelText('Recherche'), 'REF')
  await waitFor(() => expect(api.get).toHaveBeenCalledWith('/materiels', { params: { page: 1, limit: 12, search: 'REF' } }))
  await userEvent.selectOptions(screen.getByLabelText('Magasin'), 'store1')
  await userEvent.selectOptions(screen.getByLabelText('Disponibilité'), 'false')
  await waitFor(() => expect(api.get).toHaveBeenCalledWith('/materiels', { params: { page: 1, limit: 12, search: 'REF', magasin: 'store1', disponible: false } }))
})
test('affiche une erreur API et permet de réessayer', async () => {
  setup('/client/magasins')
  api.get.mockImplementation((url) => url === '/auth/me' ? Promise.resolve({ data: { user: { role: 'UTILISATEUR' } } }) : Promise.reject(new Error('network')))
  expect(await screen.findByRole('alert')).toHaveTextContent('Impossible de charger')
  api.get.mockResolvedValue({ data: { magasins: stores } })
  await userEvent.click(screen.getByRole('button', { name: 'Réessayer' }))
  expect(await screen.findByText('Magasin Centre')).toBeInTheDocument()
})
test('refuse les routes client à un autre rôle sans charger les données', async () => {
  setup('/client/materiels', 'GESTIONNAIRE')
  expect(await screen.findByRole('heading', { name: 'Accès refusé' })).toBeInTheDocument()
  expect(api.get).not.toHaveBeenCalledWith('/magasins')
  expect(api.get.mock.calls.some(([url]) => url === '/materiels')).toBe(false)
})
