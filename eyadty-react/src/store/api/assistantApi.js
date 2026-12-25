import { baseApi } from './baseApi.js'
export const assistantApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    askAssistant: builder.mutation({
      query: (body) => ({ url: '/assistant/message', method: 'POST', body }),
    }),
    getAssistantFaq: builder.query({
      query: (language) => ({ url: '/assistant/faq', params: { language } }),
    }),
  }),
})
export const { useAskAssistantMutation, useGetAssistantFaqQuery } = assistantApi
