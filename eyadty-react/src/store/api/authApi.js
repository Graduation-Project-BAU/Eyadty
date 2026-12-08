import { baseApi } from './baseApi.js'

export const authApi = baseApi.injectEndpoints({
  endpoints: builder => ({
    forgotPassword: builder.mutation({
      query: details => ({ url: '/auth/forgot-password', method: 'POST', body: details }),
    }),
    resetPassword: builder.mutation({
      query: details => ({ url: '/auth/reset-password', method: 'POST', body: details }),
    }),
    logoutAll: builder.mutation({
      query: () => ({ url: '/auth/logout-all', method: 'POST' }),
    }),
    changePassword: builder.mutation({
      query: details => ({ url: '/auth/change-password', method: 'POST', body: details }),
    }),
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
  useForgotPasswordMutation,
  useResetPasswordMutation,
  useLogoutAllMutation,
  useChangePasswordMutation,
  useLoginMutation,
  useRegisterMutation,
  useConfirmEmailMutation,
  useRequestEmailConfirmationMutation,
} = authApi
