const STORAGE_KEY = 'eyadty.session.v1'
const roles = new Set(['Patient', 'Doctor', 'Admin'])

export const emptySession = { token: null, role: null, expiresAt: null, sessionId: null, reason: null }

export function createSession(credentials) {
  try {
    if (typeof credentials?.token !== 'string' || !roles.has(credentials.role)) return null
    const parts = credentials.token.split('.')
    if (parts.length !== 3) return null
    const payload = JSON.parse(atob(parts[1].replace(/-/g, '+').replace(/_/g, '/')))
    const expiresAt = payload.exp * 1000
    if (!Number.isFinite(expiresAt) || expiresAt <= Date.now()) return null
    // The API verifies signatures and authorization; decoding here only schedules local expiry.
    return { token: credentials.token, role: credentials.role, expiresAt, sessionId: crypto.randomUUID(), reason: null }
  } catch {
    return null
  }
}

export function loadSession() {
  try {
    const saved = JSON.parse(sessionStorage.getItem(STORAGE_KEY))
    return createSession(saved) ?? { ...emptySession }
  } catch {
    return { ...emptySession }
  }
}

export function saveSession(session) {
  try {
    if (session.token) {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ token: session.token, role: session.role }))
    } else {
      sessionStorage.removeItem(STORAGE_KEY)
    }
  } catch {
    // A browser that blocks storage can still use the in-memory session until reload.
  }
}
