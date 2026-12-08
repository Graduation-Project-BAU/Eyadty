import { baseApi } from './baseApi.js'
export const recordsApi = baseApi.injectEndpoints({
  endpoints: builder => ({
    getMyVisits: builder.query({ query: () => '/patients/me/visits', providesTags: ['Visits'] }),
  }),
})
export const { useGetMyVisitsQuery } = recordsApi
