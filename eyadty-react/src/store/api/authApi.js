import { baseApi } from './baseApi'

export const authApi = baseApi.injectEndpoints({
  endpoints: builder => ({
    register: builder.mutation({
      query: details => ({
        url: '/auth/register',
        method: 'POST',
        body: details,
      }),
    }),
    login: builder.mutation({
      query: credentials => ({
        url: '/auth/login',
        method: 'POST',
        body: credentials,
      }),
    }),
    confirmEmail: builder.mutation({
      query: details => ({
        url: '/auth/confirm-email',
        method: 'POST',
        body: details,
      }),
    }),
    requestEmailConfirmation: builder.mutation({
      query: email => ({
        url: '/auth/request-email-confirmation',
        method: 'POST',
        body: { email },
      }),
    }),
  }),
})

export const {
  useLoginMutation,
  useRegisterMutation,
  useConfirmEmailMutation,
  useRequestEmailConfirmationMutation,
} = authApi
