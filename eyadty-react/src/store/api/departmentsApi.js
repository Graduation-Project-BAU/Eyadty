import { baseApi } from "./baseApi";

export const departmentsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getDepartments: builder.query({
      query: () => "/departments",
    }),
    getDepartment: builder.query({
      query: (id) => `/departments/${id}`,
    }),
    getDepartmentDoctors: builder.query({
      query: (id) => `/departments/${id}/doctors`,
    }),
  }),
});

export const { useGetDepartmentsQuery, useGetDepartmentQuery, useGetDepartmentDoctorsQuery } = departmentsApi;
