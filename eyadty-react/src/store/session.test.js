import assert from 'node:assert/strict'
import { test } from 'node:test'

const memory = new Map()
globalThis.sessionStorage = {
  getItem: key => memory.get(key) ?? null,
  setItem: (key, value) => memory.set(key, value),
  removeItem: key => memory.delete(key),
}
const { createSession, loadSession, saveSession } = await import('../utility/session.js')
const { sessionEstablished, sessionCleared } = await import('./authSlice.js')
const { default: store } = await import('./store.js')
const { baseApi } = await import('./api/baseApi.js')
const { patientsApi } = await import('./api/patientsApi.js')
const { authApi } = await import('./api/authApi.js')
const { adminApi } = await import('./api/adminApi.js')
const { getApiError } = await import('../utility/apiError.js')

function credentials(role = 'Patient', expiry = Math.floor(Date.now() / 1000) + 3600) {
  const payload = Buffer.from(JSON.stringify({ exp: expiry, sub: crypto.randomUUID() })).toString('base64url')
  return { role, token: `e30.${payload}.test-signature` }
}
function signIn(role = 'Patient') {
  const session = createSession(credentials(role))
  store.dispatch(sessionEstablished(session))
  return session
}
const json = (data, status = 200) => new Response(JSON.stringify(data), {
  status, headers: { 'Content-Type': 'application/json' },
})
const profile = { id: 1, fullName: 'Test Patient', email: 'patient@example.test', phoneNumber: null, dateOfBirth: '2000-01-01' }

test('authentication and patient profile integration', async t => {
  const originalFetch = globalThis.fetch
  try {
    await t.test('session restores across reload without storing profile/password data', () => {
      const session = createSession(credentials())
      saveSession(session)
      assert.equal(loadSession().token, session.token)
      assert.deepEqual(Object.keys(JSON.parse([...memory.values()][0])).sort(), ['role', 'token'])
      assert.equal(createSession(credentials('Unknown')), null)
      assert.equal(createSession(credentials('Patient', 1)), null)
      assert.equal(createSession({ role: 'Patient', token: 'bad-token' }), null)
      memory.set('eyadty.session.v1', '{invalid-json')
      assert.equal(loadSession().token, null)
      memory.clear()
    })

    await t.test('profile sends Bearer token and logout removes cached patient data and storage', async () => {
      const session = signIn()
      globalThis.fetch = async request => {
        assert.equal(request.headers.get('Authorization'), `Bearer ${session.token}`)
        assert.equal(new URL(request.url).pathname, '/api/patients/me')
        return json(profile)
      }
      const query = store.dispatch(patientsApi.endpoints.getMyProfile.initiate())
      assert.equal((await query.unwrap()).email, profile.email)
      assert.equal(patientsApi.endpoints.getMyProfile.select()(store.getState()).data.id, 1)
      store.dispatch(sessionCleared({ sessionId: session.sessionId }))
      assert.equal(store.getState().auth.token, null)
      assert.equal(memory.size, 0)
      assert.deepEqual(store.getState().api.queries, {})
      query.unsubscribe()
    })

    await t.test('profile save uses PUT and reloads server values after invalidation', async () => {
      signIn()
      let current = { ...profile }
      globalThis.fetch = async request => {
        if (request.method === 'PUT') {
          const details = await request.json()
          assert.deepEqual(Object.keys(details).sort(), ['dateOfBirth', 'fullName', 'phoneNumber'])
          current = { ...current, ...details }
          return new Response(null, { status: 204 })
        }
        return json(current)
      }
      const query = store.dispatch(patientsApi.endpoints.getMyProfile.initiate())
      await query.unwrap()
      const mutation = store.dispatch(patientsApi.endpoints.updateMyProfile.initiate({
        fullName: 'Updated Patient', phoneNumber: '+962790000000', dateOfBirth: '1999-02-03',
      }))
      await mutation.unwrap()
      const refreshed = store.dispatch(patientsApi.endpoints.getMyProfile.initiate(undefined, { forceRefetch: true }))
      assert.equal((await refreshed.unwrap()).fullName, 'Updated Patient')
      query.unsubscribe()
      refreshed.unsubscribe()
      mutation.reset()
    })

    await t.test('401 from a protected endpoint ends the session and clears profile cache', async () => {
      signIn()
      globalThis.fetch = async () => json({ message: 'Expired' }, 401)
      const query = store.dispatch(patientsApi.endpoints.getMyProfile.initiate(undefined, { forceRefetch: true }))
      await query
      assert.equal(store.getState().auth.token, null)
      assert.equal(store.getState().auth.reason, 'expired')
      assert.deepEqual(store.getState().api.queries, {})
      query.unsubscribe()
    })

    await t.test('failed login is anonymous and does not revoke a current session', async () => {
      const session = signIn()
      globalThis.fetch = async request => {
        assert.equal(request.headers.get('Authorization'), null)
        return json({ message: 'Invalid credentials' }, 401)
      }
      const mutation = store.dispatch(authApi.endpoints.login.initiate({ email: 'other@example.test', password: 'test-only' }))
      assert.equal((await mutation).error.status, 401)
      assert.equal(store.getState().auth.sessionId, session.sessionId)
      mutation.reset()
    })

    await t.test('an expired local session never sends its token to the server', async () => {
      const session = createSession(credentials())
      store.dispatch(sessionEstablished({ ...session, expiresAt: 1 }))
      let calls = 0
      globalThis.fetch = async () => { calls++; return json(profile) }
      const query = store.dispatch(patientsApi.endpoints.getMyProfile.initiate())
      await query
      assert.equal(calls, 0)
      assert.equal(store.getState().auth.token, null)
      query.unsubscribe()
    })

    await t.test('late unauthorized responses cannot clear a newer account session', () => {
      const previous = signIn()
      const next = signIn('Doctor')
      store.dispatch(sessionCleared({ sessionId: previous.sessionId, reason: 'expired' }))
      assert.equal(store.getState().auth.sessionId, next.sessionId)
      assert.equal(loadSession().token, next.token)
    })

    await t.test('password change and sign out call their authenticated backend endpoints', async () => {
      const session = signIn()
      const paths = []
      globalThis.fetch = async request => {
        assert.equal(request.method, 'POST')
        assert.equal(request.headers.get('Authorization'), `Bearer ${session.token}`)
        paths.push(new URL(request.url).pathname)
        return new Response(null, { status: 204 })
      }
      const change = store.dispatch(authApi.endpoints.changePassword.initiate({ currentPassword: 'old', newPassword: 'new' }))
      await change.unwrap()
      change.reset()
      const logout = store.dispatch(authApi.endpoints.logoutAll.initiate())
      await logout.unwrap()
      logout.reset()
      assert.deepEqual(paths, ['/api/auth/change-password', '/api/auth/logout-all'])
    })

    await t.test('form errors handle Identity validation, field validation, network errors, and server failures', () => {
      assert.equal(getApiError({ status: 400, data: [{ description: 'Current password is incorrect.' }] }), 'Current password is incorrect.')
      assert.equal(getApiError({ status: 400, data: { errors: { PhoneNumber: ['Invalid phone number.'] } } }), 'Invalid phone number.')
      assert.match(getApiError({ status: 'FETCH_ERROR' }), /connect/)
      assert.equal(getApiError({ status: 500, data: 'internal details' }, 'Try again.'), 'Try again.')
    })

    await t.test('database availability failures preserve the administrator session', async () => {
      const session = signIn('Admin')
      globalThis.fetch = async () => json({ status: 503, detail: 'PRIVATE SQL details' }, 503)
      const query = store.dispatch(adminApi.endpoints.getAdminUsers.initiate(1, { forceRefetch: true }))
      const result = await query
      assert.equal(result.error.status, 503)
      assert.equal(store.getState().auth.sessionId, session.sessionId)
      assert.equal(loadSession().token, session.token)
      assert.match(getApiError(result.error), /temporarily unavailable/)
      assert.doesNotMatch(getApiError(result.error), /PRIVATE|SQL/)
      query.unsubscribe()
    })

    await t.test('HTML service failures and permission errors do not sign out the account or expose server details', async () => {
      for (const status of [500, 502, 503, 403]) {
        const session = signIn('Admin')
        globalThis.fetch = async () => new Response('<html>Microsoft.Data.SqlClient.SqlException PRIVATE StackTrace</html>', { status, headers: { 'Content-Type': 'text/html' } })
        const query = store.dispatch(adminApi.endpoints.getAdminUsers.initiate(1, { forceRefetch: true }))
        const result = await query
        assert.equal(store.getState().auth.sessionId, session.sessionId)
        assert.doesNotMatch(getApiError(result.error), /Microsoft|SqlException|PRIVATE|StackTrace|<html>/)
        query.unsubscribe()
      }
    })

    await t.test('a genuine unauthorized HTML response still clears the matching session', async () => {
      signIn('Admin')
      globalThis.fetch = async () => new Response('<html>Unauthorized</html>', { status: 401, headers: { 'Content-Type': 'text/html' } })
      const query = store.dispatch(adminApi.endpoints.getAdminUsers.initiate(1, { forceRefetch: true }))
      await query
      assert.equal(store.getState().auth.token, null)
      assert.equal(store.getState().auth.reason, 'expired')
      query.unsubscribe()
    })

    await t.test('cancelled administrator requests do not revoke the session', async () => {
      const session = signIn('Admin')
      globalThis.fetch = async request => new Promise((_resolve, reject) => {
        if (request.signal.aborted) { reject(new DOMException('Aborted', 'AbortError')); return }
        request.signal.addEventListener('abort', () => reject(new DOMException('Aborted', 'AbortError')), { once: true })
      })
      const query = store.dispatch(adminApi.endpoints.getAdminUsers.initiate(1, { forceRefetch: true }))
      await new Promise(resolve => setTimeout(resolve, 0))
      query.abort()
      await query
      assert.equal(store.getState().auth.sessionId, session.sessionId)
      assert.equal(loadSession().token, session.token)
      query.unsubscribe()
    })

    await t.test('malformed API responses never render raw technical error pages', () => {
      for (const status of [200, 400, 500]) {
        assert.equal(getApiError({ status: 'PARSING_ERROR', originalStatus: status, data: 'PRIVATE StackTrace' }, 'Try again.'), 'Try again.')
      }
    })
  } finally {
    store.dispatch(sessionCleared())
    store.dispatch(baseApi.util.resetApiState())
    globalThis.fetch = originalFetch
    memory.clear()
  }
})
