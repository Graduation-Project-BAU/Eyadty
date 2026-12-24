import { test } from 'node:test'
import assert from 'node:assert/strict'
import store from './store.js'
import { ratingsApi } from './api/ratingsApi.js'

test('rating queries and writes use the correct visit and star payload', async () => {
  const original = globalThis.fetch
  const calls = []
  globalThis.fetch = async request => {
    calls.push({ path: new URL(request.url).pathname, method: request.method, body: request.method === 'PUT' ? await request.json() : null })
    return new Response(JSON.stringify(request.method === 'PUT' ? { visitId: 7, stars: 4 } : []), { headers: { 'Content-Type': 'application/json' } })
  }
  try {
    await store.dispatch(ratingsApi.endpoints.getDoctorRatings.initiate(undefined, { subscribe: false })).unwrap()
    await store.dispatch(ratingsApi.endpoints.getMyRatings.initiate(undefined, { subscribe: false })).unwrap()
    await store.dispatch(ratingsApi.endpoints.saveRating.initiate({ visitId: 7, stars: 4 })).unwrap()
    assert.deepEqual(calls, [
      { path: '/api/ratings/doctors', method: 'GET', body: null },
      { path: '/api/ratings/me', method: 'GET', body: null },
      { path: '/api/ratings/visits/7', method: 'PUT', body: { stars: 4 } },
    ])
  } finally { globalThis.fetch = original; store.dispatch(ratingsApi.util.resetApiState()) }
})
