import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import { API_BASE_URL } from '../../utility/constants.js'
import { sessionCleared } from '../authSlice.js'

const anonymousEndpoints = new Set(['login', 'register', 'confirmEmail', 'requestEmailConfirmation', 'forgotPassword', 'resetPassword', 'getClinicLocation', 'askAssistant', 'getAssistantFaq'])
// Render may suspend an idle service. Allow the first request time to wake it.
// Never automatically replay mutations, including sign-in and booking.
const coldTimeout = 90000
const warmTimeout = 15000
let lastResponseAt = 0

async function wakeRenderService(api, extraOptions) {
  const healthUrl = `${API_BASE_URL.replace(/\/api\/?$/, '')}/health/live`
  const deadline = Date.now() + coldTimeout
  while (!api.signal.aborted && Date.now() < deadline) {
    const result = await rawBaseQuery({ url: healthUrl, timeout: Math.max(1, deadline - Date.now()) }, api, extraOptions)
    if (result.data?.status === 'healthy') return null
    if (result.error?.status === 'TIMEOUT_ERROR') break
    await new Promise(resolve => {
      const finish = () => { clearTimeout(timer); api.signal.removeEventListener('abort', finish); resolve() }
      const timer = setTimeout(finish, Math.min(2000, Math.max(0, deadline - Date.now())))
      api.signal.addEventListener('abort', finish, { once: true })
    })
  }
  return { error: { status: 'TIMEOUT_ERROR', error: 'Clinic service did not become ready.' } }
}
const rawBaseQuery = fetchBaseQuery({
  baseUrl: API_BASE_URL,
  timeout: 15000,
  prepareHeaders: (headers, { getState, endpoint }) => {
    const session = getState().auth
    if (!anonymousEndpoints.has(endpoint) && session.token && session.expiresAt > Date.now()) {
      headers.set('Authorization', `Bearer ${session.token}`)
    }
    return headers
  },
})

async function baseQuery(args, api, extraOptions) {
  const session = api.getState().auth
  const authenticated = !anonymousEndpoints.has(api.endpoint) && Boolean(session.token)
  if (authenticated && session.expiresAt <= Date.now()) {
    api.dispatch(sessionCleared({ sessionId: session.sessionId, reason: 'expired' }))
    return { error: { status: 401, data: { message: 'Your session has expired.' } } }
  }
  const request = typeof args === 'string' ? { url: args } : args
  const cold = Date.now() - lastResponseAt > 10 * 60 * 1000
  if (api.endpoint === 'login' && cold && /\.onrender\.com\/api\/?$/i.test(API_BASE_URL)) {
    const failure = await wakeRenderService(api, extraOptions)
    if (failure) return failure
  }
  const result = await rawBaseQuery({ ...request, timeout: cold ? coldTimeout : warmTimeout }, api, extraOptions)
  const responseStatus = result.error?.status === 'PARSING_ERROR' ? result.error.originalStatus : result.error?.status
  if (!result.error || (typeof responseStatus === 'number' && responseStatus < 500)) lastResponseAt = Date.now()
  const status = result.error?.status === 'PARSING_ERROR' ? result.error.originalStatus : result.error?.status
  if (authenticated && status === 401) {
    api.dispatch(sessionCleared({ sessionId: session.sessionId, reason: 'expired' }))
  }
  return result
}

export const baseApi = createApi({
  reducerPath: 'api',
  baseQuery,
  tagTypes: ['MyProfile', 'Departments', 'Doctors', 'Hours', 'Availability', 'Appointments', 'Visits', 'Prescriptions', 'DoctorProfile', 'DoctorAppointments', 'DoctorPatients', 'AdminUsers', 'AdminAppointments'],
  refetchOnFocus: true,
  refetchOnReconnect: true,
  endpoints: () => ({}),
})
