import { useCallback, useEffect, useRef, useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { configureUnauthorizedHandler } from '../api/client'
import { currentUserRequest, loginRequest } from '../services/authService'
import { clearToken, getToken, setToken } from '../services/tokenStorage'
import { AuthContext } from './AuthContext'

export default function AuthProvider({ children }) {
  const queryClient = useQueryClient()
  const [session, setSession] = useState({ status: getToken() ? 'loading' : 'unauthenticated', user: null })
  const generation = useRef(0)

  const logout = useCallback(() => {
    generation.current += 1
    clearToken()
    queryClient.clear()
    setSession({ status: 'unauthenticated', user: null })
  }, [queryClient])

  const restore = useCallback(async () => {
    const token = getToken()
    const requestGeneration = ++generation.current
    if (!token) { setSession({ status: 'unauthenticated', user: null }); return }
    setSession({ status: 'loading', user: null })
    try {
      const user = await currentUserRequest()
      if (generation.current !== requestGeneration || token !== getToken()) return
      if (!user || !user.role) throw new Error('Réponse de session invalide')
      setSession({ status: 'authenticated', user })
    } catch (error) {
      if (generation.current !== requestGeneration || token !== getToken()) return
      if (error.response?.status === 401) logout()
      else setSession({ status: 'error', user: null })
    }
  }, [logout])

  useEffect(() => {
    configureUnauthorizedHandler(logout)
    return () => configureUnauthorizedHandler(null)
  }, [logout])
  useEffect(() => {
    let active = true
    Promise.resolve().then(() => { if (active && getToken()) restore() })
    return () => { active = false; generation.current += 1 }
  }, [restore])

  const mutation = useMutation({ mutationFn: loginRequest, retry: false })
  const login = async (credentials) => {
    const requestGeneration = ++generation.current
    const result = await mutation.mutateAsync(credentials)
    if (generation.current !== requestGeneration) return
    if (!result?.token || !result?.user?.role) throw new Error('Réponse de connexion invalide.')
    setToken(result.token)
    queryClient.clear()
    setSession({ status: 'authenticated', user: result.user })
  }

  return <AuthContext.Provider value={{ ...session, login, logout, retrySession: restore, isLoggingIn: mutation.isPending }}>{children}</AuthContext.Provider>
}

