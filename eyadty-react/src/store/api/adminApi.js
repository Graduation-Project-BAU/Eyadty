import { baseApi } from './baseApi.js'
import { invalidatesOnSuccess } from '../../utility/clinic.js'
export const adminApi = baseApi.injectEndpoints({
  endpoints: builder => ({
    createDepartment: builder.mutation({ query: details => ({ url: '/departments', method: 'POST', body: details }), invalidatesTags: invalidatesOnSuccess(['Departments', 'Doctors']) }),
  }),
})
export const { useCreateDepartmentMutation } = adminApi
