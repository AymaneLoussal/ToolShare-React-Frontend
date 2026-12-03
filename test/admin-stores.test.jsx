/* global jest, test, expect */
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import AdminStoresPage from '../src/pages/admin/AdminStoresPage'
import api from '../src/api/client'
jest.mock('../src/api/client', () => ({ __esModule: true, default: { get: jest.fn(), post: jest.fn(), patch: jest.fn() } }))

test('creates a store only after confirmation and invalidates admin data', async () => {
  api.get.mockResolvedValue({ data: { magasins: [] } }); api.post.mockResolvedValue({ data: {} })
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } }); const invalidate = jest.spyOn(client, 'invalidateQueries')
  render(<QueryClientProvider client={client}><AdminStoresPage /></QueryClientProvider>)
  await userEvent.click(screen.getByRole('button', { name: 'Ajouter un magasin' }))
  await userEvent.type(screen.getByLabelText('Nom'), 'Centre')
  await userEvent.click(screen.getByRole('button', { name: 'Continuer' }))
  expect(api.post).not.toHaveBeenCalled()
  await userEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Confirmer' }))
  await waitFor(() => expect(api.post).toHaveBeenCalledWith('/magasins', { nom: 'Centre', localisation: '' }))
  await waitFor(() => expect(invalidate).toHaveBeenCalledWith({ queryKey: ['admin'] }))
})
