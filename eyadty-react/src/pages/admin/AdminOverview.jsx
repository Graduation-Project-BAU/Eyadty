import { messages, t, translate } from '../../i18n/index.js'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { useGetDoctorsQuery } from '../../store/api/doctorsApi'
import { useGetDepartmentsQuery } from '../../store/api/departmentsApi'
import { useGetAdminUsersQuery, useGetAdminAppointmentsQuery } from '../../store/api/adminApi'
import Page from '../../components/common/Page'
import QueryState from '../../components/common/QueryState'
import StatusBadge from '../../components/common/StatusBadge'
import Icon from '../../components/common/Icon'
import { clinicToday, formatTime } from '../../utility/clinic'
import { panelClass, secondaryClass } from '../../utility/styles'

export default function AdminOverview() {
  useTranslation()
  const doctors = useGetDoctorsQuery()
  const departments = useGetDepartmentsQuery()
  const accounts = useGetAdminUsersQuery(1)
  const today = clinicToday()
  const appointments = useGetAdminAppointmentsQuery({ date: today, page: 1 })
  const metrics = [
    [messages.accounts, accounts, accounts.currentData?.totalCount, 'users', '/admin/users'],
    [messages.doctors, doctors, doctors.currentData?.length, 'user', '/admin/doctors'],
    [messages.departments, departments, departments.currentData?.length, 'grid', '/admin/departments'],
    [messages.todaysAppointments, appointments, appointments.currentData?.totalCount, 'calendar', '/admin/appointments'],
  ]
  return <Page title={t('clinicOverview')} description={t('overviewDescription')} actions={<Link className={secondaryClass} to="/admin/users">{t('manageAccounts')}<Icon name="arrow" className="size-4" /></Link>}>
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{metrics.map(([label, query, count, icon, to]) => <Link key={label} to={to} className={`${panelClass} transition-colors hover:border-primary-700`}><span className="mb-4 flex size-11 items-center justify-center rounded-control bg-primary-50 text-primary-700"><Icon name={icon} /></span><p className="text-sm text-muted">{translate(label)}</p><p className="mt-2 text-3xl font-bold">{translate(query.currentData && !query.error ? count : '—')}</p></Link>)}</div>
    <section className="mt-9" aria-labelledby="today-queue-title"><div className="mb-5 flex flex-wrap items-center justify-between gap-3"><div><h2 id="today-queue-title">{t('todaysSchedule')}</h2><p className="mt-2 text-sm text-muted">{translate(today)} {t('clinicTimeAsiaAmman')}</p></div><Link className={secondaryClass} to="/admin/appointments">{t('allAppointments')}<Icon name="arrow" className="size-4" /></Link></div>
      <QueryState query={appointments} empty={!appointments.currentData?.items.length} emptyMessage={t('noAppointmentsAreScheduledForToday')} />
      <div className="space-y-3">{!appointments.error && appointments.currentData?.items.slice(0, 5).map(appointment => <article key={appointment.id} className="flex flex-wrap items-center justify-between gap-5 rounded-panel border border-line bg-surface p-5"><div className="flex min-w-0 items-center gap-4"><span className="rounded-control bg-primary-50 px-3 py-2 text-sm font-semibold text-primary-800">{translate(formatTime(appointment.startsAt))}</span><div className="min-w-0"><h3 className="break-words font-semibold">{translate(appointment.patientName)}</h3><p className="mt-1 text-sm text-muted">{translate(appointment.doctorName)} · {translate(appointment.departmentName)}</p></div></div><StatusBadge status={appointment.status} /><Link className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-primary-700" to={`/admin/appointments/${appointment.id}`}>{t('viewAppointment2')}<Icon name="arrow" className="size-4" /></Link></article>)}</div>
    </section>
    <section className="mt-9 grid gap-4 md:grid-cols-3" aria-label={t('clinicManagementShortcuts')}>{[
      [messages.accountManagement, messages.reviewIdentitiesRolesEmailConfirmationAndAccountAccess, '/admin/users', 'users'],
      [messages.medicalStaff, messages.manageDoctorProfilesBookingAvailabilityAndWorkingHours, '/admin/doctors', 'user'],
      [messages.departments, messages.organizeDepartmentsAndControlNewBookings, '/admin/departments', 'grid'],
    ].map(([title, description, to, icon]) => <Link key={to} to={to} className={`${panelClass} group hover:border-primary-700`}><Icon name={icon} className="mb-4 size-6 text-primary-700" /><h2 className="text-lg">{translate(title)}</h2><p className="mt-3 text-sm leading-relaxed text-muted">{translate(description)}</p><span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-primary-700">{t('open')}<Icon name="arrow" className="size-4" /></span></Link>)}</section>
    {[accounts, doctors, departments].filter(query => query.error).map((query, index) => <QueryState key={index} query={query} />)}
  </Page>
}
