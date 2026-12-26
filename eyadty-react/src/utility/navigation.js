import { messages } from '../i18n/index.js'
import { ROUTES } from './constants'

export const publicNavigation = [
  { label: messages.home, to: ROUTES.HOME, end: true },
  { label: messages.departments, to: ROUTES.DEPARTMENTS },
  { label: messages.doctors, to: ROUTES.DOCTORS },
  { label: messages.locationNav, to: '/location' },
]

export const workspaceNavigation = {
  Doctor: [
    { label: messages.appointments, to: '/doctor', end: true },
    { label: messages.patients, to: '/doctor/patients' },
    { label: messages.myProfileAndHours, to: '/doctor/profile' },
    { label: messages.accountSecurity, to: '/account/security' },
  ],
  Admin: [
    { label: messages.overview, to: '/admin/overview' },
    { label: messages.departments, to: '/admin/departments' },
    { label: messages.doctors, to: '/admin/doctors' },
    { label: messages.accounts, to: '/admin/users' },
    { label: messages.appointments, to: '/admin/appointments' },
    { label: messages.adminRatingsTitle, to: '/admin/ratings' },
    { label: messages.accountSecurity, to: '/account/security' },
  ],
}

export const accountNavigation = {
  Patient: [
    { label: messages.overview, to: '/my-overview' },
    { label: messages.myAppointments, to: ROUTES.MY_APPOINTMENTS },
    { label: messages.myVisits, to: ROUTES.MY_VISITS },
    { label: messages.myPrescriptions, to: ROUTES.MY_PRESCRIPTIONS },
    { label: messages.myProfile, to: ROUTES.MY_PROFILE },
    { label: messages.accountSecurity, to: '/account/security' },
  ],
  ...workspaceNavigation,
}
