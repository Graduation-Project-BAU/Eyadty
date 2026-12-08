import { baseApi } from './baseApi.js'
import { invalidatesOnSuccess } from '../../utility/clinic.js'
const clinicalTags = ['Visits', 'Prescriptions', 'Appointments', 'DoctorAppointments', 'AdminAppointments', 'DoctorPatients']
export const doctorWorkspaceApi = baseApi.injectEndpoints({
  endpoints: builder => ({
    getDoctorProfile: builder.query({ query: () => '/doctors/me', providesTags: ['DoctorProfile'] }),
    updateDoctorProfile: builder.mutation({ query: details => ({ url: '/doctors/me', method: 'PUT', body: details }), invalidatesTags: invalidatesOnSuccess(['DoctorProfile', 'Doctors', 'AdminUsers', 'Prescriptions']) }),
    getMyWorkingHours: builder.query({ query: () => '/doctors/me/working-hours', providesTags: ['Hours'] }),
    getDoctorAppointments: builder.query({ query: filter => ({ url: '/doctors/me/appointments', params: filter ? { filter } : {} }), providesTags: ['DoctorAppointments'] }),
    getDoctorPatients: builder.query({ query: () => '/doctors/me/patients', providesTags: ['DoctorPatients'] }),
  }),
})
export const { useGetDoctorProfileQuery, useUpdateDoctorProfileMutation, useGetMyWorkingHoursQuery, useGetDoctorAppointmentsQuery, useGetDoctorPatientsQuery } = doctorWorkspaceApi
