import { baseApi } from "./baseApi";

export const departmentsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getDepartments: builder.query({
      query: () => "/departments",
      providesTags: ['Departments'],
    }),
    getDepartment: builder.query({
      query: (id) => `/departments/${id}`,
      providesTags: ['Departments'],
    }),
    getDepartmentDoctors: builder.query({
      query: (id) => `/departments/${id}/doctors`,
      providesTags: ['Doctors', 'Departments'],
    }),
  }),
});

export const { useGetDepartmentsQuery, useGetDepartmentQuery, useGetDepartmentDoctorsQuery } = departmentsApi;
