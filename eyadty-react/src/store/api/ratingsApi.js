import { baseApi } from './baseApi.js'

export const ratingsApi = baseApi.enhanceEndpoints({ addTagTypes: ['Ratings'] }).injectEndpoints({
  endpoints: builder => ({
    getAdminRatings: builder.query({ query: () => '/ratings/admin', providesTags: ['Ratings'] }),
    getPendingRatings: builder.query({ query: () => '/ratings/pending', providesTags: ['Ratings'] }),
    saveAppointmentRating: builder.mutation({
      query: ({ appointmentId, stars }) => ({ url: `/ratings/appointments/${appointmentId}`, method: 'PUT', body: { stars } }),
      invalidatesTags: (_result, error) => error ? [] : ['Ratings'],
    }),
    getDoctorRatings: builder.query({ query: () => '/ratings/doctors', providesTags: ['Ratings'] }),
    getMyRatings: builder.query({ query: () => '/ratings/me', providesTags: ['Ratings'] }),
    saveRating: builder.mutation({
      query: ({ visitId, stars }) => ({ url: `/ratings/visits/${visitId}`, method: 'PUT', body: { stars } }),
      invalidatesTags: (_result, error) => error ? [] : ['Ratings'],
    }),
  }),
})
export const { useGetAdminRatingsQuery, useGetDoctorRatingsQuery, useGetMyRatingsQuery, useSaveRatingMutation, useGetPendingRatingsQuery, useSaveAppointmentRatingMutation } = ratingsApi
