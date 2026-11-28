import { baseApi } from "./baseApi";

export const departmentsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getDepartments: builder.query({
      query: () => "/departments",
    }),
  }),
});

export const { useGetDepartmentsQuery } = departmentsApi;
