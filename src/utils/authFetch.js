const STORAGE_KEY = 'auth_session'

export function getAuthSession() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (!parsed?.token) return null
    if (parsed.expiresAt) {
      const expMs = new Date(parsed.expiresAt.replace(' ', 'T')).getTime()
      if (isFinite(expMs) && expMs < Date.now()) return null
    }
    return parsed
  } catch { return null }
}

export async function authFetch(input, init = {}) {
  const session = getAuthSession()
  const headers = new Headers(init.headers || {})
  if (session?.token && !headers.has('Authorization')) {
    headers.set('Authorization', 'Bearer ' + session.token)
  }
  return fetch(input, { ...init, headers })
}

export default authFetch
