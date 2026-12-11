import { ROUTES } from './constants'

export const publicNavigation = [
  { label: 'Home', to: ROUTES.HOME, end: true },
  { label: 'Departments', to: ROUTES.DEPARTMENTS },
  { label: 'Doctors', to: ROUTES.DOCTORS },
]

export const workspaceNavigation = {
  Doctor: [
    { label: 'Appointments', to: '/doctor', end: true },
    { label: 'Patients', to: '/doctor/patients' },
    { label: 'My profile and hours', to: '/doctor/profile' },
    { label: 'Account security', to: '/account/security' },
  ],
  Admin: [
    { label: 'Overview', to: '/admin/overview' },
    { label: 'Departments', to: '/admin/departments' },
    { label: 'Doctors', to: '/admin/doctors' },
    { label: 'Accounts', to: '/admin/users' },
    { label: 'Appointments', to: '/admin/appointments' },
    { label: 'Account security', to: '/account/security' },
  ],
}

export const accountNavigation = {
  Patient: [
    { label: 'Overview', to: '/my-overview' },
    { label: 'My appointments', to: ROUTES.MY_APPOINTMENTS },
    { label: 'My visits', to: ROUTES.MY_VISITS },
    { label: 'My prescriptions', to: ROUTES.MY_PRESCRIPTIONS },
    { label: 'My profile', to: ROUTES.MY_PROFILE },
    { label: 'Account security', to: '/account/security' },
  ],
  ...workspaceNavigation,
}
