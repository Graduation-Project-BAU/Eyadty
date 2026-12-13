import { getLocale } from '../../i18n/index.js'
import { messages, t, translate } from '../../i18n/index.js'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { useGetMyAppointmentsQuery } from '../../store/api/appointmentsApi'
import { useGetMyVisitsQuery, useGetMyPrescriptionsQuery } from '../../store/api/recordsApi'
import Page from '../../components/common/Page'
import QueryState from '../../components/common/QueryState'
import Icon from '../../components/common/Icon'
import StatusBadge from '../../components/common/StatusBadge'
import PatientNavigation from '../../components/layout/PatientNavigation'
import useNow from '../../hooks/useNow'
import { formatDate, formatTime } from '../../utility/clinic'
import { buttonClass, panelClass, secondaryClass } from '../../utility/styles'

export default function PatientOverview() {
  useTranslation()
  const appointments = useGetMyAppointmentsQuery('upcoming')
  const visits = useGetMyVisitsQuery()
  const prescriptions = useGetMyPrescriptionsQuery()
  const now = useNow()
  const upcoming = (appointments.currentData ?? []).filter(item => !item.cancelledAt && new Date(item.startsAt).getTime() > now).sort((a, b) => new Date(a.startsAt) - new Date(b.startsAt))
  const next = upcoming[0]
  const recent = [...(visits.currentData ?? [])].sort((a, b) => new Date(b.startedAt) - new Date(a.startedAt)).slice(0, 3)
  const metrics = [
    [messages.upcomingAppointments, appointments, upcoming.length, 'calendar', '/my-appointments'],
    [messages.recordedVisits, visits, visits.currentData?.length, 'clipboard', '/my-visits'],
    [messages.prescriptions, prescriptions, prescriptions.currentData?.length, 'medication', '/my-prescriptions'],
  ]
  return <Page title={t('yourCareInOnePlace')} description={t('appointmentsVisitNotesAndPrescriptionsAllTogether')} actions={<Link to="/doctors" className={buttonClass}><Icon name="search" />{t('findADoctor')}</Link>}>
    <PatientNavigation />
    <div className="mb-7 grid gap-4 sm:grid-cols-3 sm:gap-5">
      {metrics.map(([label, query, count, icon, to]) => <Link key={label} to={to} className={`${panelClass} flex items-center gap-5 transition-colors hover:border-primary-700`}>
        <span className="flex size-12 shrink-0 items-center justify-center rounded-control bg-primary-50 text-primary-700"><Icon name={icon} className="size-6" /></span>
        <div><p className="text-sm text-muted">{translate(label)}</p><p className="mt-1 text-3xl font-bold tracking-tight">{translate(query.currentData && !query.error ? count : '—')}</p></div>
      </Link>)}
    </div>
    <div className="grid items-stretch gap-5 lg:grid-cols-[1.7fr_1fr]">
      <section className={panelClass} aria-labelledby="next-appointment-title">
        <h2 id="next-appointment-title" className="flex items-center gap-3"><Icon name="calendar" className="size-6 text-primary-700" />{t('nextAppointment')}</h2>
        <QueryState query={appointments} empty={!next} emptyMessage={t('youHaveNoUpcomingAppointmentsFindADoctor')} />
        {next && !appointments.error ? <div className="mt-6 flex flex-wrap items-center gap-5 border-y border-line py-5">
          <div className="flex h-24 w-24 shrink-0 flex-col items-center justify-center rounded-control bg-primary-50 text-primary-800"><span className="text-4xl font-bold">{translate(new Intl.DateTimeFormat(getLocale(), { day: '2-digit', timeZone: 'Asia/Amman' }).format(new Date(next.startsAt)))}</span><span className="mt-1 text-sm font-semibold uppercase">{translate(new Intl.DateTimeFormat(getLocale(), { month: 'short', timeZone: 'Asia/Amman' }).format(new Date(next.startsAt)))}</span></div>
          <div className="min-w-0"><h3 className="break-words text-xl font-semibold">{translate(next.doctorName)}</h3><p className="mt-1 text-muted">{translate(next.departmentName)}</p><div className="mt-3 flex flex-wrap items-center gap-3"><p className="flex items-center gap-2 text-sm"><Icon name="clock" className="size-4" />{translate(formatTime(next.startsAt))}–{translate(formatTime(next.endsAt))}</p><StatusBadge status={next.status} /></div></div>
        </div> : null}
        <Link to="/my-appointments" className={`${secondaryClass} mt-5`}>{t('viewAppointments')}<Icon name="arrow" className="size-4" /></Link>
      </section>
      <aside className="flex flex-col items-start justify-center rounded-panel border border-primary-100 bg-mint p-6 sm:p-8"><h2>{t('yourNextStep')}</h2><p className="mt-4 max-w-sm leading-relaxed text-muted">{t('chooseADoctorAndATimeThatWorks')}</p><Link to="/doctors" className={`${buttonClass} mt-6`}><Icon name="search" />{t('exploreDoctors')}</Link></aside>
    </div>
    <section className="mt-9" aria-labelledby="recent-visits-title">
      <div className="flex flex-wrap items-center justify-between gap-3"><h2 id="recent-visits-title">{t('recentVisits')}</h2><Link to="/my-visits" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-primary-700">{t('allVisits')}<Icon name="arrow" className="size-4" /></Link></div>
      <QueryState query={visits} empty={!recent.length} emptyMessage={t('yourVisitHistoryWillAppearHereAfterYour')} />
      <div className="mt-4 space-y-3">{!visits.error && recent.map(visit => <article key={visit.id} className="flex flex-wrap items-center justify-between gap-5 rounded-panel border border-line bg-surface p-5 sm:p-6"><div className="flex min-w-0 items-center gap-4"><span className="flex size-11 shrink-0 items-center justify-center rounded-control bg-primary-50 text-primary-700"><Icon name="clipboard" /></span><div className="min-w-0"><h3 className="break-words font-semibold">{translate(visit.doctorName)}</h3><p className="mt-1 text-sm text-muted">{translate(visit.departmentName)}</p></div></div><p className="text-sm text-muted">{translate(formatDate(visit.startedAt))}</p><StatusBadge status={visit.completedAt ? messages.completed : messages.inprogress} /><Link to={`/my-visits#visit-${visit.id}`} className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-primary-700">{t('viewVisit')}<Icon name="arrow" className="size-4" /></Link></article>)}</div>
    </section>
    {prescriptions.error ? <QueryState query={prescriptions} /> : null}
  </Page>
}
