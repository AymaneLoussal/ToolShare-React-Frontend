/* global jest, test, expect */
import { render, screen } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MemoryRouter } from 'react-router-dom'
import AdminPage from '../src/pages/admin/AdminPage'
import api from '../src/api/client'

jest.mock('../src/api/client', () => ({ __esModule: true, default: { get: jest.fn() } }))
jest.mock('recharts', () => ({ ResponsiveContainer: ({ children }) => <div>{children}</div>, BarChart: ({ children }) => <div>{children}</div>, Bar: () => null, CartesianGrid: () => null, Tooltip: () => null, XAxis: () => null, YAxis: () => null }))

test('dashboard uses totals and counts overdue reservations across pages', async () => {
  api.get.mockImplementation((url, { params } = {}) => {
    if (url === '/magasins') return Promise.resolve({ data: { magasins: [{ actif: true }, { actif: false }] } })
    if (url === '/users') return Promise.resolve({ data: { users: [{ role: 'GESTIONNAIRE' }, { role: 'UTILISATEUR' }] } })
    if (url === '/materiels') return Promise.resolve({ data: { pagination: { total: params.disponible ? 75 : 150 } } })
    if (params.statut === 'EN_COURS' && params.limit === 100) return Promise.resolve({ data: { reservations: [{ _id: String(params.page), dateFin: '2020-01-01' }], pagination: { pages: 2 } } })
    return Promise.resolve({ data: { reservations: [], pagination: { total: params.statut === 'EN_COURS' ? 120 : 3 } } })
  })
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  render(<QueryClientProvider client={client}><MemoryRouter><AdminPage /></MemoryRouter></QueryClientProvider>)
  expect(await screen.findByText('150')).toBeInTheDocument()
  expect(screen.getByText('75')).toBeInTheDocument()
  expect(screen.getByText('EN_COURS : 120')).toBeInTheDocument()
  expect(api.get).toHaveBeenCalledWith('/reservations', { params: { page: 2, limit: 100, statut: 'EN_COURS' } })
})

test('dashboard shows an empty chart state when all reservation counts are zero', async () => {
  api.get.mockImplementation((url) => {
    if (url === '/magasins') return Promise.resolve({ data: { magasins: [] } })
    if (url === '/users') return Promise.resolve({ data: { users: [] } })
    if (url === '/materiels') return Promise.resolve({ data: { pagination: { total: 0 } } })
    return Promise.resolve({ data: { reservations: [], pagination: { total: 0, pages: 1 } } })
  })
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  render(<QueryClientProvider client={client}><MemoryRouter><AdminPage /></MemoryRouter></QueryClientProvider>)
  expect(await screen.findByText('Aucune réservation à afficher dans le graphique.')).toBeInTheDocument()
  expect(screen.getByText('EN_COURS : 0')).toBeInTheDocument()
})
