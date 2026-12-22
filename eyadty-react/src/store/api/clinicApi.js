import { baseApi } from './baseApi.js'

export const clinicApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getClinicLocation: builder.query({ query: () => '/clinic/location' }),
  }),
})
export const { useGetClinicLocationQuery } = clinicApi
