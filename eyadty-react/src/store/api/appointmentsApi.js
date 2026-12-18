import { baseApi } from './baseApi.js'
import { invalidatesOnSuccess } from '../../utility/clinic.js'
export const appointmentsApi = baseApi.injectEndpoints({
  endpoints: builder => ({
    getMyAppointments: builder.query({ query: filter => ({ url: '/appointments/me', params: filter ? { filter } : {} }), providesTags: ['Appointments'] }),
    createAppointment: builder.mutation({ query: details => ({ url: '/appointments', method: 'POST', body: details, responseHandler: 'content-type' }), invalidatesTags: invalidatesOnSuccess(['Appointments', 'Availability', 'DoctorAppointments', 'AdminAppointments', 'DoctorPatients']) }),
    cancelAppointment: builder.mutation({ query: id => ({ url: `/appointments/${id}`, method: 'DELETE' }), invalidatesTags: invalidatesOnSuccess(['Appointments', 'Availability', 'DoctorAppointments', 'AdminAppointments']) }),
  }),
})
export const { useGetMyAppointmentsQuery, useCreateAppointmentMutation, useCancelAppointmentMutation } = appointmentsApi
