import assert from 'node:assert/strict'
import { test } from 'node:test'
import { routeUrl, parseRoutes } from './routing.js'

test('road routing uses separate car and foot services with alternatives', () => {
  const origin = { latitude: 31.97, longitude: 35.91 }
  const end = { latitude: 32.0069, longitude: 35.87449 }
  const car = new URL(routeUrl(origin, end))
  assert.match(car.pathname, /routed-car/)
  assert.ok(car.pathname.includes('35.91,31.97;35.87449,32.0069'))
  assert.equal(car.searchParams.get('alternatives'), 'true')
  assert.match(new URL(routeUrl(origin, end, 'walking')).pathname, /routed-foot/)
  assert.throws(() => routeUrl(null, end))
  assert.throws(() => routeUrl(origin, end, 'driving', 'http://insecure.test'))
})

test('road routes discard invalid geometry and select the fastest returned candidate', () => {
  const geometry = { type: 'LineString', coordinates: [[35.91, 31.97], [35.87449, 32.0069]] }
  const routes = parseRoutes({ code: 'Ok', routes: [
    { distance: 5000, duration: 1000, geometry },
    { distance: 6000, duration: 800, geometry },
    { distance: -1, duration: 700, geometry },
    { distance: 3000, duration: 500, geometry: { type: 'LineString', coordinates: [[200, 32], [35, 32]] } },
  ] })
  assert.equal(routes.length, 2)
  assert.equal(routes[0].duration, 800)
  assert.equal(routes[0].distance, 6000)
  assert.deepEqual(routes[0].points[0], [31.97, 35.91])
  assert.deepEqual(parseRoutes({ code: 'NoRoute', routes: [] }), [])
  assert.deepEqual(parseRoutes(null), [])
})
import {
  validCoordinates,
  distanceKm,
  directionsUrl,
  locationErrorKey,
} from './location.js'

const hospital = { latitude: 32.0069, longitude: 35.87449 }
test('coordinates reject missing, nonfinite and out-of-range values but allow zero', () => {
  assert.equal(validCoordinates({ latitude: 0, longitude: 0 }), true)
  for (const point of [
    null,
    {},
    { latitude: '32', longitude: 35 },
    { latitude: NaN, longitude: 0 },
    { latitude: 91, longitude: 0 },
    { latitude: 0, longitude: Infinity },
    { latitude: 0, longitude: -181 },
  ]) {
    assert.equal(validCoordinates(point), false)
    assert.equal(distanceKm(point, hospital), null)
    assert.equal(directionsUrl(point), null)
  }
})
test('direct distance handles identical points, known distance, symmetry and antipodes', () => {
  assert.equal(distanceKm(hospital, hospital), 0)
  assert.ok(
    Math.abs(
      distanceKm({ latitude: 0, longitude: 0 }, { latitude: 0, longitude: 1 }) -
        111.195,
    ) < 0.001,
  )
  const origin = { latitude: 31.95, longitude: 35.93 }
  assert.equal(distanceKm(origin, hospital), distanceKm(hospital, origin))
  assert.ok(
    Number.isFinite(
      distanceKm(
        { latitude: 90, longitude: 0 },
        { latitude: -90, longitude: 180 },
      ),
    ),
  )
})
test('directions work without permission and share only coordinates after opting in', () => {
  const fallback = new URL(directionsUrl(hospital, null, 'walking'))
  assert.equal(
    fallback.origin + fallback.pathname,
    'https://www.google.com/maps/dir/',
  )
  assert.equal(fallback.searchParams.get('api'), '1')
  assert.equal(fallback.searchParams.get('destination'), '32.0069,35.87449')
  assert.equal(fallback.searchParams.get('travelmode'), 'walking')
  assert.equal(fallback.searchParams.has('origin'), false)
  const located = new URL(
    directionsUrl(
      hospital,
      { latitude: 0, longitude: 0, email: 'private@example.test' },
      'unexpected',
    ),
  )
  assert.equal(located.searchParams.get('origin'), '0,0')
  assert.equal(located.searchParams.get('travelmode'), 'driving')
  assert.equal(located.href.includes('private'), false)
  assert.equal(
    new URL(
      directionsUrl(hospital, { latitude: 100, longitude: 0 }),
    ).searchParams.has('origin'),
    false,
  )
})
test('geolocation failures distinguish denied permission, unavailable position and timeout', () => {
  assert.equal(locationErrorKey({ code: 1 }), 'locationPermissionDenied')
  assert.equal(locationErrorKey({ code: 2 }), 'locationUnavailable')
  assert.equal(locationErrorKey({ code: 3 }), 'locationTimeout')
  assert.equal(locationErrorKey(null), 'locationUnavailable')
})

test('public clinic query uses the backend location contract without requesting a device position', async () => {
  const { default: store } = await import('../store/store.js')
  const { clinicApi } = await import('../store/api/clinicApi.js')
  const { sessionEstablished, sessionCleared } = await import(
    '../store/authSlice.js'
  )
  // Even a signed-in account reads this public endpoint without a bearer token.
  store.dispatch(
    sessionEstablished({
      token: 'test-account-token',
      role: 'Patient',
      expiresAt: Date.now() + 60000,
      sessionId: 'location-test',
    }),
  )
  const original = globalThis.fetch
  let calls = 0
  globalThis.fetch = async (request) => {
    calls += 1
    const url = new URL(request.url)
    assert.equal(request.method, 'GET')
    assert.equal(url.pathname, '/api/clinic/location')
    assert.equal(url.search, '')
    assert.equal(request.headers.has('Authorization'), false)
    return new Response(
      JSON.stringify({
        ...hospital,
        nameEn: 'Eyadty',
        isDemonstration: true,
      }),
      { headers: { 'Content-Type': 'application/json' } },
    )
  }
  const request = store.dispatch(
    clinicApi.endpoints.getClinicLocation.initiate(undefined, {
      subscribe: false,
    }),
  )
  try {
    const result = await request.unwrap()
    assert.equal(calls, 1)
    assert.equal(result.latitude, hospital.latitude)
    assert.equal(result.isDemonstration, true)
  } finally {
    request.unsubscribe()
    store.dispatch(sessionCleared())
    store.dispatch(clinicApi.util.resetApiState())
    globalThis.fetch = original
  }
})
