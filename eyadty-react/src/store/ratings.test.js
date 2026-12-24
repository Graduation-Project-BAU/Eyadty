import { test } from 'node:test'
import assert from 'node:assert/strict'
import store from './store.js'
import { ratingsApi } from './api/ratingsApi.js'

test('real summary replaces a flagged zero-review demo without blending scores', async () => {
  store.dispatch(ratingsApi.util.resetApiState())
  const original = globalThis.fetch
  let real = false
  globalThis.fetch = async () => new Response(JSON.stringify([{ doctorId: 1, average: real ? 1 : 4.2, count: real ? 1 : 0, isDemo: !real }]), { headers: { 'Content-Type': 'application/json' } })
  try {
    const demo = await store.dispatch(ratingsApi.endpoints.getDoctorRatings.initiate(undefined, { subscribe: false, forceRefetch: true })).unwrap()
    assert.equal(demo[0].isDemo, true)
    assert.equal(demo[0].count, 0)
    real = true
    const actual = await store.dispatch(ratingsApi.endpoints.getDoctorRatings.initiate(undefined, { subscribe: false, forceRefetch: true })).unwrap()
    assert.equal(actual[0].average, 1)
    assert.equal(actual[0].count, 1)
    assert.equal(actual[0].isDemo, false)
  } finally { globalThis.fetch = original; store.dispatch(ratingsApi.util.resetApiState()) }
})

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
