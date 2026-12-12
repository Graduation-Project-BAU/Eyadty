import { baseApi } from './baseApi.js'
import { invalidatesOnSuccess } from '../../utility/clinic.js'
export const adminApi = baseApi.injectEndpoints({
  endpoints: builder => ({
    createDepartment: builder.mutation({ query: details => ({ url: '/departments', method: 'POST', body: details }), invalidatesTags: invalidatesOnSuccess(['Departments', 'Doctors']) }),
    updateDepartment: builder.mutation({ query: ({ id, ...details }) => ({ url: `/departments/${id}`, method: 'PUT', body: details }), invalidatesTags: invalidatesOnSuccess(['Departments', 'Doctors', 'Availability', 'DoctorProfile', 'Appointments', 'AdminAppointments', 'Visits', 'Prescriptions']) }),
    deleteDepartment: builder.mutation({ query: id => ({ url: `/departments/${id}`, method: 'DELETE' }), invalidatesTags: invalidatesOnSuccess(['Departments']) }),
    createDoctor: builder.mutation({ query: details => ({ url: '/doctors', method: 'POST', body: details }), invalidatesTags: invalidatesOnSuccess(['Doctors', 'AdminUsers']) }),
    updateDoctor: builder.mutation({ query: ({ id, ...details }) => ({ url: `/doctors/${id}`, method: 'PUT', body: details }), invalidatesTags: invalidatesOnSuccess(['Doctors', 'DoctorProfile', 'Availability']) }),
    retireDoctor: builder.mutation({ query: id => ({ url: `/doctors/${id}`, method: 'DELETE', responseHandler: 'content-type' }), invalidatesTags: invalidatesOnSuccess(['Doctors', 'AdminUsers', 'Availability', 'Hours', 'DoctorProfile']) }),
    setDoctorBooking: builder.mutation({ query: ({ id, isBookingEnabled }) => ({ url: `/doctors/${id}/booking-status`, method: 'PATCH', body: { isBookingEnabled } }), invalidatesTags: invalidatesOnSuccess(['Doctors', 'DoctorProfile', 'Availability']) }),
    setDoctorHours: builder.mutation({ query: ({ id, hours }) => ({ url: `/doctors/${id}/working-hours`, method: 'PUT', body: { hours } }), invalidatesTags: invalidatesOnSuccess(['Hours', 'Availability']) }),
    getAdminUsers: builder.query({ query: page => ({ url: '/admin/users', params: { page, pageSize: 20 } }), providesTags: ['AdminUsers'] }),
    getAdminUser: builder.query({ query: id => `/admin/users/${encodeURIComponent(id)}`, providesTags: ['AdminUsers'] }),
    deleteAccount: builder.mutation({ query: id => ({ url: `/admin/users/${encodeURIComponent(id)}`, method: 'DELETE', responseHandler: 'content-type' }), invalidatesTags: invalidatesOnSuccess(['AdminUsers', 'Doctors', 'DoctorProfile', 'Hours', 'Availability']) }),
    setAccountStatus: builder.mutation({ query: ({ id, isActive }) => ({ url: `/admin/users/${encodeURIComponent(id)}/status`, method: 'PATCH', body: { isActive } }), invalidatesTags: invalidatesOnSuccess(['AdminUsers', 'Doctors', 'Availability']) }),
    getAdminAppointments: builder.query({ query: params => ({ url: '/admin/appointments', params: { ...params, pageSize: 20 } }), providesTags: ['AdminAppointments'] }),
    getAdminAppointment: builder.query({ query: id => `/admin/appointments/${id}`, providesTags: ['AdminAppointments'] }),
    cancelAdminAppointment: builder.mutation({ query: id => ({ url: `/admin/appointments/${id}`, method: 'DELETE' }), invalidatesTags: invalidatesOnSuccess(['AdminAppointments', 'Appointments', 'DoctorAppointments', 'Availability']) }),
  }),
})
export const { useCreateDepartmentMutation, useUpdateDepartmentMutation, useDeleteDepartmentMutation, useCreateDoctorMutation, useUpdateDoctorMutation, useRetireDoctorMutation, useSetDoctorBookingMutation, useSetDoctorHoursMutation, useGetAdminUsersQuery, useGetAdminUserQuery, useDeleteAccountMutation, useSetAccountStatusMutation, useGetAdminAppointmentsQuery, useGetAdminAppointmentQuery, useCancelAdminAppointmentMutation } = adminApi
