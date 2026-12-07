/* global jest, beforeEach, test, expect */
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import AuthProvider from '../src/context/AuthProvider'
import App from '../src/App'
import api from '../src/api/client'

jest.mock('../src/api/client', () => ({ __esModule: true, default: { post: jest.fn(), get: jest.fn() }, configureUnauthorizedHandler: jest.fn() }))
// Authentication tests do not render dashboard data or exercise chart components.
jest.mock('recharts', () => ({}))

function renderApp(path = '/connexion') {
  window.history.replaceState({}, '', path)
  const client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } })
  return { client, ...render(<QueryClientProvider client={client}><AuthProvider><App /></AuthProvider></QueryClientProvider>) }
}
const testUser = { role: 'UTILISATEUR' }
async function fillAndSubmit() {
  await userEvent.type(screen.getByLabelText('Adresse e-mail'), 'personne@example.test')
  await userEvent.type(screen.getByLabelText('Mot de passe'), 'motdepasse')
  await userEvent.click(screen.getByRole('button', { name: 'Se connecter' }))
}
beforeEach(() => { sessionStorage.clear(); api.post.mockReset(); api.get.mockReset() })

test('valide les champs obligatoires et le format de l’adresse', async () => {
  renderApp()
  await userEvent.click(screen.getByRole('button', { name: 'Se connecter' }))
  expect(screen.getByRole('alert')).toHaveTextContent('Veuillez renseigner')
  await userEvent.type(screen.getByLabelText('Adresse e-mail'), 'invalide')
  await userEvent.type(screen.getByLabelText('Mot de passe'), 'test')
  await userEvent.click(screen.getByRole('button', { name: 'Se connecter' }))
  expect(screen.getByRole('alert')).toHaveTextContent('adresse e-mail valide')
  expect(api.post).not.toHaveBeenCalled()
})

test.each([['UTILISATEUR', '/client', 'Espace client'], ['GESTIONNAIRE', '/gestionnaire', 'Espace gestionnaire'], ['ADMIN', '/administrateur', 'Espace administrateur']])('connecte et redirige le rôle %s', async (role, path, title) => {
  api.post.mockResolvedValue({ data: { token: 'test-token', user: { role } } })
  renderApp()
  await fillAndSubmit()
  expect(await screen.findByRole('heading', { name: title }, { timeout: 5000 })).toBeInTheDocument()
  expect(window.location.pathname).toBe(path)
  expect(api.post).toHaveBeenCalledWith('/auth/login', { email: 'personne@example.test', motDePasse: 'motdepasse' }, { skipAuth: true })
  expect(sessionStorage.getItem('toolshare.token')).toBe('test-token')
})

test('affiche une erreur claire pour des identifiants incorrects', async () => {
  api.post.mockRejectedValue({ response: { status: 401 } })
  renderApp()
  await fillAndSubmit()
  expect(await screen.findByRole('alert')).toHaveTextContent('Adresse e-mail ou mot de passe incorrect')
  expect(window.location.pathname).toBe('/connexion')
})

test.each(['/client', '/gestionnaire', '/administrateur'])('protège %s sans session', async (path) => {
  renderApp(path)
  expect(await screen.findByRole('heading', { name: 'Connexion' })).toBeInTheDocument()
  expect(window.location.pathname).toBe('/connexion')
})

test('restaure une session et attend la validation avant de rendre la route', async () => {
  sessionStorage.setItem('toolshare.token', 'test-token')
  let resolve
  api.get.mockReturnValue(new Promise((done) => { resolve = done }))
  renderApp('/client')
  expect(screen.getByRole('status')).toHaveTextContent('Vérification')
  expect(window.location.pathname).toBe('/client')
  resolve({ data: { user: testUser } })
  expect(await screen.findByRole('heading', { name: 'Espace client' })).toBeInTheDocument()
  expect(api.get).toHaveBeenCalledWith('/auth/me')
})

test('refuse un rôle non autorisé', async () => {
  sessionStorage.setItem('toolshare.token', 'test-token')
  api.get.mockResolvedValue({ data: { user: testUser } })
  renderApp('/administrateur')
  expect(await screen.findByRole('heading', { name: 'Accès refusé' })).toBeInTheDocument()
  expect(window.location.pathname).toBe('/403')
})

test('déconnecte et efface le cache et le jeton', async () => {
  sessionStorage.setItem('toolshare.token', 'test-token')
  api.get.mockResolvedValue({ data: { user: testUser } })
  const { client } = renderApp('/client')
  await screen.findByRole('heading', { name: 'Espace client' })
  client.setQueryData(['private'], { value: 1 })
  await userEvent.click(screen.getByRole('button', { name: 'Déconnexion' }))
  expect(await screen.findByRole('heading', { name: 'Connexion' })).toBeInTheDocument()
  expect(sessionStorage.getItem('toolshare.token')).toBeNull()
  expect(client.getQueryData(['private'])).toBeUndefined()
})

test('supprime un jeton invalide et redirige vers la connexion', async () => {
  sessionStorage.setItem('toolshare.token', 'expired')
  api.get.mockRejectedValue({ response: { status: 401 } })
  renderApp('/client')
  expect(await screen.findByRole('heading', { name: 'Connexion' })).toBeInTheDocument()
  expect(sessionStorage.getItem('toolshare.token')).toBeNull()
})

test('conserve le jeton lors d’une panne réseau et permet de réessayer', async () => {
  sessionStorage.setItem('toolshare.token', 'test-token')
  api.get.mockRejectedValueOnce(new Error('network')).mockResolvedValueOnce({ data: { user: testUser } })
  renderApp('/client')
  expect(await screen.findByRole('alert')).toHaveTextContent('Impossible de vérifier votre session')
  expect(sessionStorage.getItem('toolshare.token')).toBe('test-token')
  await userEvent.click(screen.getByRole('button', { name: 'Réessayer' }))
  await waitFor(() => expect(screen.getByRole('heading', { name: 'Espace client' })).toBeInTheDocument())
})


test('affiche le mot de passe et désactive la soumission pendant la connexion', async () => {
  let resolve
  api.post.mockReturnValue(new Promise((done) => { resolve = done }))
  renderApp()
  const password = screen.getByLabelText('Mot de passe')
  expect(password).toHaveAttribute('type', 'password')
  await userEvent.click(screen.getByRole('button', { name: 'Afficher le mot de passe' }))
  expect(password).toHaveAttribute('type', 'text')
  await fillAndSubmit()
  expect(screen.getByRole('button', { name: 'Connexion en cours…' })).toBeDisabled()
  resolve({ data: { token: 'test-token', user: testUser } })
  expect(await screen.findByRole('heading', { name: 'Espace client' })).toBeInTheDocument()
})

test('demo login uses the dedicated endpoint without sending a password', async () => {
  const { loginRequest } = await import('../src/services/authService')
  api.post.mockResolvedValue({ data: { token: 'demo-token', user: testUser } })
  await expect(loginRequest({ demo: true })).resolves.toEqual({ token: 'demo-token', user: testUser })
  expect(api.post).toHaveBeenCalledWith('/auth/demo', {}, { skipAuth: true })
})
