import { baseApi } from './baseApi.js'
export const doctorsApi = baseApi.injectEndpoints({
  endpoints: builder => ({
    getDoctors: builder.query({ query: () => '/doctors', providesTags: ['Doctors'] }),
    getDoctor: builder.query({ query: id => `/doctors/${id}`, providesTags: ['Doctors'] }),
    getDoctorHours: builder.query({ query: id => `/doctors/${id}/working-hours`, providesTags: ['Hours'] }),
    getAvailability: builder.query({ query: ({ id, date }) => ({ url: `/doctors/${id}/availability`, params: { date } }), providesTags: ['Availability'] }),
  }),
})
export const { useGetDoctorsQuery, useGetDoctorQuery, useGetDoctorHoursQuery, useGetAvailabilityQuery } = doctorsApi
