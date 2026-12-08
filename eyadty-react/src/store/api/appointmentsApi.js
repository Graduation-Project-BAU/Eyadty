import { baseApi } from './baseApi.js'
import { invalidatesOnSuccess } from '../../utility/clinic.js'
export const appointmentsApi = baseApi.injectEndpoints({
  endpoints: builder => ({
    getMyAppointments: builder.query({ query: filter => ({ url: '/appointments/me', params: filter ? { filter } : {} }), providesTags: ['Appointments'] }),
    createAppointment: builder.mutation({ query: details => ({ url: '/appointments', method: 'POST', body: details }), invalidatesTags: invalidatesOnSuccess(['Appointments', 'Availability', 'DoctorAppointments', 'AdminAppointments', 'DoctorPatients']) }),
  }),
})
export const { useGetMyAppointmentsQuery, useCreateAppointmentMutation } = appointmentsApi
