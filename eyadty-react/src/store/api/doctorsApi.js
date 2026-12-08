import { baseApi } from './baseApi.js'
export const doctorsApi = baseApi.injectEndpoints({
  endpoints: builder => ({
    getDoctors: builder.query({ query: () => '/doctors', providesTags: ['Doctors'] }),
  }),
})
export const { useGetDoctorsQuery } = doctorsApi
