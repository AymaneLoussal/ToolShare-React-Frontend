import api from '../api/client'

export async function loginRequest(credentials) {
  const { data } = await api.post(credentials.demo ? '/auth/demo' : '/auth/login', credentials.demo ? {} : credentials, { skipAuth: true })
  return data
}
export async function currentUserRequest() {
  const { data } = await api.get('/auth/me')
  return data.user
}
