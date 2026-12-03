import axios from 'axios'
import { getToken } from '../services/tokenStorage'

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || '/api' })
let onUnauthorized = () => {}
export function configureUnauthorizedHandler(handler) { onUnauthorized = handler || (() => {}) }

api.interceptors.request.use((config) => {
  const token = getToken()
  if (token && !config.skipAuth) config.headers.set('Authorization', `Bearer ${token}`)
  return config
})
api.interceptors.response.use(undefined, (error) => {
  const status = error.response?.status
  error.userMessage = status === 401 ? 'Identifiants incorrects ou session expirée.' : status === 403 ? 'Vous ne disposez pas des droits nécessaires.' : !error.response ? 'Impossible de joindre le serveur. Vérifiez votre connexion.' : 'Une erreur est survenue. Veuillez réessayer.'
  const authorization = error.config?.headers?.get?.('Authorization')
  if (status === 401 && authorization && authorization === `Bearer ${getToken()}`) onUnauthorized()
  return Promise.reject(error)
})
export default api
