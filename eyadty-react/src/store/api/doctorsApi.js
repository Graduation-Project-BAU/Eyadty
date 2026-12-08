import { baseApi } from './baseApi.js'
export const doctorsApi = baseApi.injectEndpoints({
  endpoints: builder => ({
    getDoctors: builder.query({ query: () => '/doctors', providesTags: ['Doctors'] }),
    getDoctor: builder.query({ query: id => `/doctors/${id}`, providesTags: ['Doctors'] }),
    getDoctorHours: builder.query({ query: id => `/doctors/${id}/working-hours`, providesTags: ['Hours'] }),
  }),
})
export const { useGetDoctorsQuery, useGetDoctorQuery, useGetDoctorHoursQuery } = doctorsApi
