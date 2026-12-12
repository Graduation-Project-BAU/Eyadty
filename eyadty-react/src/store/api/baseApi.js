import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import { API_BASE_URL } from '../../utility/constants.js'
import { sessionCleared } from '../authSlice.js'

const anonymousEndpoints = new Set(['login', 'register', 'confirmEmail', 'requestEmailConfirmation', 'forgotPassword', 'resetPassword'])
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
  const result = await rawBaseQuery(args, api, extraOptions)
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
