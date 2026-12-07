/* global jest, beforeEach, test, expect */
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MemoryRouter } from 'react-router-dom'
import ReservationForm from '../src/components/reservations/ReservationForm'
import ReservationsPage from '../src/pages/client/ReservationsPage'
import ReservationStatusBadge from '../src/components/reservations/ReservationStatusBadge'
import api from '../src/api/client'
import { AuthContext } from '../src/context/AuthContext'

jest.mock('../src/api/client', () => ({ __esModule: true, default: { get: jest.fn(), post: jest.fn(), patch: jest.fn() } }))
const material = { _id: 'm1', nom: 'Perceuse', magasin: 's1' }
const reservation = { _id: 'r1', materiel: { _id: '0123456789abcdef01234567', nom: 'Perceuse' }, magasin: { nom: 'Centre' }, statut: 'CONFIRMEE', dateDebut: '2099-01-01T10:00:00Z', dateFin: '2099-01-01T12:00:00Z', dureeHeures: 2 }
function setup(component, user = { role: 'UTILISATEUR' }) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } })
  const invalidate = jest.spyOn(client, 'invalidateQueries')
  render(<QueryClientProvider client={client}><MemoryRouter><AuthContext.Provider value={{ user }}>{component}</AuthContext.Provider></MemoryRouter></QueryClientProvider>)
  return { invalidate }
}
async function fillForm() {
  await userEvent.type(screen.getByLabelText('Date et heure de début'), '2099-01-01T10:00')
  await userEvent.type(screen.getByLabelText('Durée en heures'), '2')
}
beforeEach(() => { api.get.mockReset(); api.post.mockReset(); api.patch.mockReset() })

test.each([['CONFIRMEE', 'Confirmée', 'bg-blue-50'], ['EN_COURS', 'En cours', 'bg-amber-50'], ['TERMINEE', 'Terminée', 'bg-green-50'], ['ANNULEE', 'Annulée', 'bg-red-50']])('affiche le badge %s', (status, label, color) => {
  render(<ReservationStatusBadge status={status} />)
  const badge = screen.getByText(label)
  expect(badge).toHaveClass('inline-flex', 'self-start', 'items-center', 'w-fit', 'rounded-full', color)
  expect(badge.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
})

test('valide la date et la durée avant toute vérification', async () => {
  setup(<ReservationForm material={material} store="Centre" />)
  await userEvent.click(screen.getByRole('button', { name: 'Vérifier la disponibilité' }))
  expect(screen.getByRole('alert')).toHaveTextContent('date de début future')
  await userEvent.type(screen.getByLabelText('Date et heure de début'), '2099-01-01T10:00')
  await userEvent.click(screen.getByRole('button', { name: 'Vérifier la disponibilité' }))
  expect(screen.getByRole('alert')).toHaveTextContent('durée positive')
  expect(api.get).not.toHaveBeenCalled()
})
test('vérifie puis confirme la réservation et invalide les données', async () => {
  api.get.mockResolvedValue({ data: { disponible: true, dateDebut: reservation.dateDebut, dateFin: reservation.dateFin } })
  api.post.mockResolvedValue({ data: { reservation } })
  const { invalidate } = setup(<ReservationForm material={material} store="Centre" />)
  await fillForm()
  await userEvent.click(screen.getByRole('button', { name: 'Vérifier la disponibilité' }))
  expect(await screen.findByText('Récapitulatif de la réservation')).toBeInTheDocument()
  expect(api.get).toHaveBeenCalledWith('/reservations/disponibilite', { params: expect.objectContaining({ magasin: 's1', materiel: 'm1', dureeHeures: 2, dateDebut: expect.any(String) }) })
  await userEvent.click(screen.getByRole('button', { name: 'Confirmer la réservation' }))
  expect(await screen.findByText(/Réservation confirmée/)).toBeInTheDocument()
  expect(api.post).toHaveBeenCalledWith('/reservations', expect.objectContaining({ magasin: 's1', materiel: 'm1', dureeHeures: 2 }))
  expect(invalidate).toHaveBeenCalledWith({ queryKey: ['reservations'] })
  expect(invalidate).toHaveBeenCalledWith({ queryKey: ['materials'] })
})
test('affiche une indisponibilité et un conflit de création', async () => {
  api.get.mockResolvedValueOnce({ data: { disponible: false } }).mockResolvedValueOnce({ data: { disponible: true, dateFin: reservation.dateFin } })
  api.post.mockRejectedValue({ response: { status: 409 } })
  setup(<ReservationForm material={material} store="Centre" />)
  await fillForm()
  await userEvent.click(screen.getByRole('button', { name: 'Vérifier la disponibilité' }))
  expect(await screen.findByText(/pas disponible/)).toBeInTheDocument()
  await userEvent.click(screen.getByRole('button', { name: 'Vérifier la disponibilité' }))
  await userEvent.click(await screen.findByRole('button', { name: 'Confirmer la réservation' }))
  expect(await screen.findByRole('alert')).toHaveTextContent('a changé')
  expect(screen.queryByRole('button', { name: 'Confirmer la réservation' })).not.toBeInTheDocument()
})
test('affiche et filtre les réservations avec pagination serveur', async () => {
  api.get.mockImplementation((url, { params }) => Promise.resolve({ data: { reservations: [reservation], pagination: { page: params.page, pages: 2 } } }))
  setup(<ReservationsPage />)
  expect(await screen.findByRole('heading', { name: 'Perceuse' })).toBeInTheDocument()
  expect(screen.getByText('Centre')).toBeInTheDocument()
  await userEvent.click(screen.getByRole('button', { name: 'Suivant' }))
  expect(await screen.findByText('Page 2 sur 2')).toBeInTheDocument()
  await userEvent.selectOptions(screen.getByLabelText('Statut'), 'EN_COURS')
  await waitFor(() => expect(api.get).toHaveBeenCalledWith('/reservations/mes-reservations', { params: { page: 1, limit: 12, statut: 'EN_COURS' } }))
})
test('valide et applique les filtres matériel et période', async () => {
  api.get.mockImplementation((url, { params }) => Promise.resolve({ data: { reservations: params.limit === 100 ? [reservation] : [], pagination: { page: 1, pages: 1 } } }))
  setup(<ReservationsPage />)
  await screen.findByRole('option', { name: 'Perceuse' })
  await userEvent.selectOptions(screen.getByLabelText('Matériel'), '0123456789abcdef01234567')
  await userEvent.type(screen.getByLabelText('Période à partir du'), '2099-01-01T10:00')
  await userEvent.type(screen.getByLabelText("Période jusqu'au"), '2099-01-02T10:00')
  await userEvent.click(screen.getByRole('button', { name: 'Appliquer les filtres' }))
  await waitFor(() => expect(api.get).toHaveBeenCalledWith('/reservations/mes-reservations', { params: { page: 1, limit: 12, materiel: '0123456789abcdef01234567', du: new Date('2099-01-01T10:00').toISOString(), au: new Date('2099-01-02T10:00').toISOString() } }))
})
test('demande confirmation puis annule et invalide les données', async () => {
  api.get.mockResolvedValue({ data: { reservations: [reservation], pagination: { page: 1, pages: 1 } } })
  api.patch.mockResolvedValue({ data: { reservation } })
  const { invalidate } = setup(<ReservationsPage />)
  await userEvent.click(await screen.findByRole('button', { name: 'Annuler la réservation' }))
  expect(api.patch).not.toHaveBeenCalled()
  const dialog = screen.getByRole('dialog')
  await userEvent.click(within(dialog).getByRole('button', { name: 'Confirmer l’annulation' }))
  await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
  expect(api.patch).toHaveBeenCalledWith('/reservations/r1/annuler')
  expect(invalidate).toHaveBeenCalledWith({ queryKey: ['reservations'] })
})
test('conserve la confirmation et affiche une erreur si l’annulation échoue', async () => {
  api.get.mockResolvedValue({ data: { reservations: [reservation], pagination: { page: 1, pages: 1 } } })
  api.patch.mockRejectedValue({ response: { status: 409 } })
  setup(<ReservationsPage />)
  await userEvent.click(await screen.findByRole('button', { name: 'Annuler la réservation' }))
  await userEvent.click(screen.getByRole('button', { name: 'Confirmer l’annulation' }))
  expect(await screen.findByRole('alert')).toHaveTextContent('a changé')
  expect(screen.getByRole('dialog')).toBeInTheDocument()
})

test('demo reservation form permits availability checks but not confirmation', async () => {
  api.get.mockResolvedValue({ data: { disponible: true, dateFin: reservation.dateFin } })
  setup(<ReservationForm material={material} store="Centre" readOnly />)
  await fillForm()
  await userEvent.click(screen.getByRole('button', { name: 'Vérifier la disponibilité' }))
  expect(await screen.findByText('Récapitulatif de la réservation')).toBeInTheDocument()
  expect(screen.queryByRole('button', { name: 'Confirmer la réservation' })).not.toBeInTheDocument()
  expect(api.post).not.toHaveBeenCalled()
})
test('demo history displays labelled examples without cancellation controls', async () => {
  api.get.mockResolvedValue({ data: { reservations: [reservation], pagination: { page: 1, pages: 1 } } })
  setup(<ReservationsPage />, { role: 'UTILISATEUR', email: 'demo.client@example.com' })
  expect(await screen.findByRole('heading', { name: 'Perceuse' })).toBeInTheDocument()
  expect(screen.getByRole('heading', { name: 'Exemples de réservations (fictifs)' })).toBeInTheDocument()
  expect(screen.queryByRole('button', { name: 'Annuler la réservation' })).not.toBeInTheDocument()
  expect(api.patch).not.toHaveBeenCalled()
})
