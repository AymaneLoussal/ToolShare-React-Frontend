/* global jest, test, expect */
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import AdminUsersPage from '../src/pages/admin/AdminUsersPage'
import api from '../src/api/client'
jest.mock('../src/api/client', () => ({ __esModule: true, default: { get: jest.fn(), post: jest.fn(), patch: jest.fn() } }))
test('edits only permitted user fields after confirmation', async () => {
  api.get.mockImplementation((url) => Promise.resolve({ data: url === '/users' ? { users: [{ _id: 'u1', nom: 'Alice', email: 'alice@example.test', role: 'UTILISATEUR', actif: true }] } : { magasins: [] } })); api.patch.mockResolvedValue({ data: {} })
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  render(<QueryClientProvider client={client}><AdminUsersPage /></QueryClientProvider>)
  await userEvent.click(await screen.findByRole('button', { name: 'Modifier' }))
  await userEvent.clear(screen.getByLabelText('Nom')); await userEvent.type(screen.getByLabelText('Nom'), 'Alicia')
  await userEvent.click(screen.getByRole('button', { name: 'Continuer' }))
  await userEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Confirmer' }))
  await waitFor(() => expect(api.patch).toHaveBeenCalledWith('/users/u1', { nom: 'Alicia', email: 'alice@example.test' }))
})
