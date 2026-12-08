import { baseApi } from './baseApi.js'
import { invalidatesOnSuccess } from '../../utility/clinic.js'
export const appointmentsApi = baseApi.injectEndpoints({
  endpoints: builder => ({
    getMyAppointments: builder.query({ query: filter => ({ url: '/appointments/me', params: filter ? { filter } : {} }), providesTags: ['Appointments'] }),
  }),
})
export const { useGetMyAppointmentsQuery } = appointmentsApi
