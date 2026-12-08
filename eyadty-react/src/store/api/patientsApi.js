import { baseApi } from './baseApi.js'

export const patientsApi = baseApi.injectEndpoints({
  endpoints: builder => ({
    getMyProfile: builder.query({
      query: () => '/patients/me',
      providesTags: ['MyProfile'],
    }),
  }),
})

export const { useGetMyProfileQuery } = patientsApi
