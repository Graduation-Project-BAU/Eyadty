import { baseApi } from './baseApi.js'
export const recordsApi = baseApi.injectEndpoints({
  endpoints: builder => ({
    getMyVisits: builder.query({ query: () => '/patients/me/visits', providesTags: ['Visits'] }),
    getMyPrescriptions: builder.query({ query: () => '/patients/me/prescriptions', providesTags: ['Prescriptions'] }),
    getPrescription: builder.query({ query: id => `/prescriptions/${id}`, providesTags: ['Prescriptions'] }),
  }),
})
export const { useGetMyVisitsQuery, useGetMyPrescriptionsQuery, useGetPrescriptionQuery } = recordsApi
