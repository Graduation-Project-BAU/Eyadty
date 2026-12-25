import { test } from 'node:test'
import assert from 'node:assert/strict'
import store from './store.js'
import { ratingsApi } from './api/ratingsApi.js'
import { appointmentStatus } from '../utility/clinic.js'

test('bookings become ended at the exact end boundary without completing medical visits', () => {
  const end = Date.parse('2030-12-24T10:00:00+03:00')
  const appointment = { status: 'Booked', endsAt: '2030-12-24T10:00:00+03:00', cancelledAt: null }
  assert.equal(appointmentStatus(appointment, end - 1), 'Booked')
  assert.equal(appointmentStatus(appointment, end), 'Ended')
  assert.equal(appointmentStatus(appointment, end + 86400000), 'Ended')
  assert.equal(appointmentStatus({ ...appointment, status: 'Completed' }, end), 'Completed')
  assert.equal(appointmentStatus({ ...appointment, status: 'Cancelled', cancelledAt: appointment.endsAt }, end), 'Cancelled')
})

test('pending invitations and booking ratings use appointment IDs rather than fabricate visits', async () => {
  store.dispatch(ratingsApi.util.resetApiState())
  const original = globalThis.fetch
  const calls = []
  globalThis.fetch = async request => {
    calls.push({ path: new URL(request.url).pathname, method: request.method, body: request.method === 'PUT' ? await request.json() : null })
    return new Response(JSON.stringify(request.method === 'PUT' ? { appointmentId: 11, stars: 5 } : []), { headers: { 'Content-Type': 'application/json' } })
  }
  try {
    await store.dispatch(ratingsApi.endpoints.getPendingRatings.initiate(undefined, { subscribe: false })).unwrap()
    await store.dispatch(ratingsApi.endpoints.saveAppointmentRating.initiate({ appointmentId: 11, stars: 5 })).unwrap()
    assert.deepEqual(calls, [{ path: '/api/ratings/pending', method: 'GET', body: null }, { path: '/api/ratings/appointments/11', method: 'PUT', body: { stars: 5 } }])
  } finally { globalThis.fetch = original; store.dispatch(ratingsApi.util.resetApiState()) }
})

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
