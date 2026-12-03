const TOKEN_KEY = 'toolshare.token'

export function getToken() {
  try { return sessionStorage.getItem(TOKEN_KEY) } catch { return null }
}
export function setToken(token) {
  sessionStorage.setItem(TOKEN_KEY, token)
}
export function clearToken() {
  try { sessionStorage.removeItem(TOKEN_KEY) } catch { /* Storage may be unavailable. */ }
}
