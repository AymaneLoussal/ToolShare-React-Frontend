/* global jest, test, expect */
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import AdminAssignmentsPage from '../src/pages/admin/AdminAssignmentsPage'
import api from '../src/api/client'
jest.mock('../src/api/client', () => ({ __esModule: true, default: { get: jest.fn(), patch: jest.fn() } }))
test('assigns an active store and refreshes administrator data', async () => {
  api.get.mockImplementation((url) => Promise.resolve({ data: url === '/users' ? { users: [{ _id: 'u1', nom: 'Alice', magasin: 's1' }] } : { magasins: [{ _id: 's1', nom: 'Centre', actif: true }, { _id: 's2', nom: 'Fermé', actif: false }] } })); api.patch.mockResolvedValue({ data: {} })
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } }); const invalidate = jest.spyOn(client, 'invalidateQueries')
  render(<QueryClientProvider client={client}><AdminAssignmentsPage /></QueryClientProvider>)
  await userEvent.click(await screen.findByRole('button', { name: 'Changer de magasin' }))
  expect(screen.queryByRole('option', { name: 'Fermé' })).not.toBeInTheDocument()
  await userEvent.selectOptions(screen.getByLabelText('Magasin actif'), 's1'); await userEvent.click(screen.getByRole('button', { name: 'Confirmer' }))
  await waitFor(() => expect(api.patch).toHaveBeenCalledWith('/admin/gestionnaires/u1/magasin', { magasin: 's1' }))
  await waitFor(() => expect(invalidate).toHaveBeenCalledWith({ queryKey: ['admin'] }))
})
