/* global jest, test, expect */
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import AdminReservationsPage from '../src/pages/admin/AdminReservationsPage'
import api from '../src/api/client'
jest.mock('../src/api/client', () => ({ __esModule: true, default: { get: jest.fn() } }))
test('combines supported filters and requests the next server page', async () => {
  api.get.mockImplementation((url) => Promise.resolve({ data: url === '/magasins' ? { magasins: [{ _id: 's1', nom: 'Centre' }] } : url === '/materiels' ? { materiels: [{ _id: 'm1', nom: 'Scie' }], pagination: { pages: 1 } } : { reservations: [], pagination: { pages: 2 } } }))
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  render(<QueryClientProvider client={client}><AdminReservationsPage /></QueryClientProvider>)
  await screen.findByRole('option', { name: 'Centre' }); await userEvent.selectOptions(screen.getByLabelText('Magasin'), 's1'); await userEvent.selectOptions(screen.getByLabelText('Matériel'), 'm1'); await userEvent.selectOptions(screen.getByLabelText('Statut'), 'EN_COURS'); await userEvent.click(screen.getByRole('button', { name: 'Appliquer' }))
  await waitFor(() => expect(api.get).toHaveBeenCalledWith('/reservations', { params: { page: 1, limit: 12, magasin: 's1', materiel: 'm1', statut: 'EN_COURS' } }))
  await userEvent.click(await screen.findByRole('button', { name: 'Suivant' }))
  await waitFor(() => expect(api.get).toHaveBeenCalledWith('/reservations', { params: { page: 2, limit: 12, magasin: 's1', materiel: 'm1', statut: 'EN_COURS' } }))
})
