import { baseApi } from './baseApi.js'

export const patientsApi = baseApi.injectEndpoints({
  endpoints: builder => ({
    getMyProfile: builder.query({
      query: () => '/patients/me',
      providesTags: ['MyProfile'],
    }),
    updateMyProfile: builder.mutation({
      query: details => ({ url: '/patients/me', method: 'PUT', body: details }),
      invalidatesTags: (_result, error) => error ? [] : ['MyProfile'],
    }),
  }),
})

export const { useGetMyProfileQuery, useUpdateMyProfileMutation } = patientsApi
