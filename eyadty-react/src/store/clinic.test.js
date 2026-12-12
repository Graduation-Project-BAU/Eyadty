import assert from 'node:assert/strict'
import { test } from 'node:test'
const storage = new Map()
globalThis.sessionStorage = { getItem: key => storage.get(key) ?? null, setItem: (key, value) => storage.set(key, value), removeItem: key => storage.delete(key) }
const { default: store } = await import('./store.js')
const { sessionEstablished, sessionCleared } = await import('./authSlice.js')
const { createSession } = await import('../utility/session.js')
const { isId, slotTimestamp, bookingEnabled, canCancel } = await import('../utility/clinic.js')
const { loginDestination } = await import('../utility/roleRoutes.js')
const { doctorsApi } = await import('./api/doctorsApi.js')
const { appointmentsApi } = await import('./api/appointmentsApi.js')
const { recordsApi } = await import('./api/recordsApi.js')
const { doctorWorkspaceApi } = await import('./api/doctorWorkspaceApi.js')
const { adminApi } = await import('./api/adminApi.js')
const { authApi } = await import('./api/authApi.js')
const json = (value, status = 200) => new Response(JSON.stringify(value), { status, headers: { 'Content-Type': 'application/json' } })
function signIn(role) {
  const payload = Buffer.from(JSON.stringify({ exp: Math.floor(Date.now() / 1000) + 3600 })).toString('base64url')
  const session = createSession({ role, token: `e30.${payload}.qa-signature` })
  store.dispatch(sessionEstablished(session))
  return session
}
async function run(api, name, args, expected, response = null, status = 204) {
  let called = false
  const original = globalThis.fetch
  globalThis.fetch = async request => {
    called = true
    const url = new URL(request.url)
    assert.equal(url.pathname, expected.path)
    assert.equal(request.method, expected.method ?? 'GET')
    if (expected.params) assert.deepEqual(Object.fromEntries(url.searchParams), expected.params)
    if (expected.body) assert.deepEqual(await request.json(), expected.body)
    assert.equal(request.headers.get('Authorization'), expected.anonymous ? null : `Bearer ${store.getState().auth.token}`)
    return status === 204 ? new Response(null, { status }) : json(response, status)
  }
  const request = store.dispatch(api.endpoints[name].initiate(args, { subscribe: false, forceRefetch: true }))
  try { const result = await request; assert.equal(called, true); return result }
  finally { request.unsubscribe?.(); request.reset?.(); globalThis.fetch = original }
}
test('clinic workflows and role API contracts', async t => {
  try {
    await t.test('clinic time stays in Amman and booking controls use all availability flags', () => {
      assert.equal(Date.parse(slotTimestamp('2026-12-09', '09:00:00')), Date.parse('2026-12-09T06:00:00Z'))
      assert.equal(isId('1'), true)
      for (const id of ['-1', '0', '1e3', '2147483648', 'x']) assert.equal(isId(id), false)
      assert.equal(bookingEnabled({ isActive: true, isBookingEnabled: true, departmentBookingEnabled: true }), true)
      assert.equal(bookingEnabled({ isActive: false, isBookingEnabled: true, departmentBookingEnabled: true }), false)
      assert.equal(bookingEnabled({ isActive: true, isBookingEnabled: true, departmentBookingEnabled: false }), false)
      const appointment = { status: 'Booked', startsAt: '2026-12-10T06:00:00Z', cancelledAt: null }
      const now = Date.parse('2026-12-09T06:00:00Z')
      assert.equal(canCancel(appointment, now), true)
      assert.equal(canCancel({ ...appointment, status: 'InProgress' }, now), false)
      assert.equal(canCancel(appointment, now + 2 * 86400000), false)
    })
    await t.test('login destinations respect role and reject external or cross-role return paths', () => {
      assert.equal(loginDestination('Patient', '/doctors/5'), '/doctors/5')
      assert.equal(loginDestination('Doctor', '/doctor/patients/2'), '/doctor/patients/2')
      assert.equal(loginDestination('Admin', '/admin/users'), '/admin/users')
      assert.equal(loginDestination('Patient'), '/my-overview')
      assert.equal(loginDestination('Patient', '/admin/users'), '/my-overview')
      assert.equal(loginDestination('Admin', '//outside.example'), '/admin/departments')
      assert.equal(loginDestination('Doctor', 'https://outside.example'), '/doctor')
    })
    await t.test('doctor directory hours and availability use real public endpoints', async () => {
      store.dispatch(sessionCleared())
      await run(doctorsApi, 'getDoctors', undefined, { path: '/api/doctors', anonymous: true }, [], 200)
      await run(doctorsApi, 'getDoctor', 5, { path: '/api/doctors/5', anonymous: true }, { id: 5 }, 200)
      await run(doctorsApi, 'getDoctorHours', 5, { path: '/api/doctors/5/working-hours', anonymous: true }, [], 200)
      await run(doctorsApi, 'getAvailability', { id: 5, date: '2026-12-09' }, { path: '/api/doctors/5/availability', params: { date: '2026-12-09' }, anonymous: true }, [], 200)
    })
    await t.test('patient booking uses server doctor id and timezone-qualified start and preserves conflicts', async () => {
      signIn('Patient')
      const details = { doctorId: 5, startsAt: slotTimestamp('2026-12-09', '09:00:00') }
      const failed = await run(appointmentsApi, 'createAppointment', details, { path: '/api/appointments', method: 'POST', body: details }, 'The requested slot is already booked.', 409)
      assert.equal(failed.error.status, 409)
      const saved = await run(appointmentsApi, 'createAppointment', details, { path: '/api/appointments', method: 'POST', body: details }, { id: 42, ...details }, 201)
      assert.equal(saved.data.id, 42)
      await run(appointmentsApi, 'getMyAppointments', 'cancelled', { path: '/api/appointments/me', params: { filter: 'cancelled' } }, [], 200)
      await run(appointmentsApi, 'cancelAppointment', 42, { path: '/api/appointments/42', method: 'DELETE' })
    })
    await t.test('patient records and individual prescription calls stay under authorized API routes', async () => {
      signIn('Patient')
      await run(recordsApi, 'getMyVisits', undefined, { path: '/api/patients/me/visits' }, [], 200)
      await run(recordsApi, 'getMyPrescriptions', undefined, { path: '/api/patients/me/prescriptions' }, [], 200)
      await run(recordsApi, 'getPrescription', 9, { path: '/api/prescriptions/9' }, { id: 9, items: [] }, 200)
    })
    await t.test('doctor record access is scoped to their patients and clinical writes use correct visit ids', async () => {
      signIn('Doctor')
      await run(doctorWorkspaceApi, 'getDoctorPatient', 7, { path: '/api/doctors/me/patients/7' }, { id: 7 }, 200)
      await run(doctorWorkspaceApi, 'getDoctorPatientVisits', 7, { path: '/api/doctors/me/patients/7/visits' }, [], 200)
      await run(doctorWorkspaceApi, 'getDoctorPatientPrescriptions', 7, { path: '/api/doctors/me/patients/7/prescriptions' }, [], 200)
      await run(doctorWorkspaceApi, 'startVisit', 42, { path: '/api/visits/start', method: 'POST', body: { appointmentId: 42 } }, { id: 17 }, 201)
      const visit = { complaint: 'QA complaint', diagnosis: 'QA diagnosis', patientInstructions: 'QA instructions', privateNotes: 'QA private note' }
      await run(doctorWorkspaceApi, 'completeVisit', { id: 17, ...visit }, { path: '/api/visits/17/complete', method: 'PUT', body: visit })
      await run(doctorWorkspaceApi, 'updateVisit', { id: 17, ...visit }, { path: '/api/visits/17', method: 'PUT', body: visit })
      const items = [{ medicationName: 'QA medicine', dose: 'QA dose', frequency: 'QA frequency', duration: 'QA duration', quantity: null, unit: null, instructions: 'QA instruction' }]
      await run(doctorWorkspaceApi, 'createPrescription', { visitId: 17, items }, { path: '/api/prescriptions', method: 'POST', body: { visitId: 17, items } }, { id: 9 }, 201)
      await run(doctorWorkspaceApi, 'updatePrescription', { id: 9, items }, { path: '/api/prescriptions/9', method: 'PUT', body: { items } })
    })
    await t.test('administrative account actions and paging send explicit booleans and ids', async () => {
      signIn('Admin')
      await run(adminApi, 'getAdminUsers', 2, { path: '/api/admin/users', params: { page: '2', pageSize: '20' } }, { items: [], totalCount: 0 }, 200)
      await run(adminApi, 'setAccountStatus', { id: 'qa-user', isActive: false }, { path: '/api/admin/users/qa-user/status', method: 'PATCH', body: { isActive: false } })
      await run(adminApi, 'setDoctorBooking', { id: 5, isBookingEnabled: false }, { path: '/api/doctors/5/booking-status', method: 'PATCH', body: { isBookingEnabled: false } })
      const hours = [{ dayOfWeek: 1, startTime: '09:00:00', endTime: '17:00:00' }]
      await run(adminApi, 'setDoctorHours', { id: 5, hours }, { path: '/api/doctors/5/working-hours', method: 'PUT', body: { hours } })
      await run(adminApi, 'getAdminAppointments', { page: 1, filter: 'upcoming', doctorId: 5 }, { path: '/api/admin/appointments', params: { page: '1', filter: 'upcoming', doctorId: '5', pageSize: '20' } }, { items: [], totalCount: 0 }, 200)
      await run(adminApi, 'cancelAdminAppointment', 42, { path: '/api/admin/appointments/42', method: 'DELETE' })
    })
    await t.test('password recovery is anonymous and passes the six-digit code without an Identity token', async () => {
      signIn('Patient')
      await run(authApi, 'forgotPassword', { email: 'qa@example.test' }, { path: '/api/auth/forgot-password', method: 'POST', body: { email: 'qa@example.test' }, anonymous: true }, { message: 'If eligible.' }, 200)
      const details = { email: 'qa@example.test', code: '123456', newPassword: 'QA-password!123' }
      await run(authApi, 'resetPassword', details, { path: '/api/auth/reset-password', method: 'POST', body: details, anonymous: true })
    })
  } finally { store.dispatch(sessionCleared()); storage.clear() }
})
