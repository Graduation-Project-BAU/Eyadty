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
    getDoctorPatient: builder.query({ query: id => `/doctors/me/patients/${id}`, providesTags: ['DoctorPatients'] }),
    getDoctorPatientVisits: builder.query({ query: id => `/doctors/me/patients/${id}/visits`, providesTags: ['Visits'] }),
    getDoctorPatientPrescriptions: builder.query({ query: id => `/doctors/me/patients/${id}/prescriptions`, providesTags: ['Prescriptions'] }),
    startVisit: builder.mutation({ query: appointmentId => ({ url: '/visits/start', method: 'POST', body: { appointmentId } }), invalidatesTags: invalidatesOnSuccess(clinicalTags) }),
    completeVisit: builder.mutation({ query: ({ id, ...details }) => ({ url: `/visits/${id}/complete`, method: 'PUT', body: details }), invalidatesTags: invalidatesOnSuccess(clinicalTags) }),
    updateVisit: builder.mutation({ query: ({ id, ...details }) => ({ url: `/visits/${id}`, method: 'PUT', body: details }), invalidatesTags: invalidatesOnSuccess(clinicalTags) }),
    createPrescription: builder.mutation({ query: details => ({ url: '/prescriptions', method: 'POST', body: details }), invalidatesTags: invalidatesOnSuccess(['Prescriptions']) }),
    updatePrescription: builder.mutation({ query: ({ id, ...details }) => ({ url: `/prescriptions/${id}`, method: 'PUT', body: details }), invalidatesTags: invalidatesOnSuccess(['Prescriptions']) }),
  }),
})
export const { useGetDoctorProfileQuery, useUpdateDoctorProfileMutation, useGetMyWorkingHoursQuery, useGetDoctorAppointmentsQuery, useGetDoctorPatientsQuery, useGetDoctorPatientQuery, useGetDoctorPatientVisitsQuery, useGetDoctorPatientPrescriptionsQuery, useStartVisitMutation, useCompleteVisitMutation, useUpdateVisitMutation, useCreatePrescriptionMutation, useUpdatePrescriptionMutation } = doctorWorkspaceApi
export const useLazyGetDoctorPatientVisitsQuery = doctorWorkspaceApi.useLazyGetDoctorPatientVisitsQuery
