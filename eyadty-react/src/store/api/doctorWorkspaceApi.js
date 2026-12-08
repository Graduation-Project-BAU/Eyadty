import { baseApi } from './baseApi.js'
import { invalidatesOnSuccess } from '../../utility/clinic.js'
const clinicalTags = ['Visits', 'Prescriptions', 'Appointments', 'DoctorAppointments', 'AdminAppointments', 'DoctorPatients']
export const doctorWorkspaceApi = baseApi.injectEndpoints({
  endpoints: builder => ({
    getDoctorProfile: builder.query({ query: () => '/doctors/me', providesTags: ['DoctorProfile'] }),
    updateDoctorProfile: builder.mutation({ query: details => ({ url: '/doctors/me', method: 'PUT', body: details }), invalidatesTags: invalidatesOnSuccess(['DoctorProfile', 'Doctors', 'AdminUsers', 'Prescriptions']) }),
  }),
})
export const { useGetDoctorProfileQuery, useUpdateDoctorProfileMutation } = doctorWorkspaceApi
