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
  const appointments = useGetMyAppointmentsQuery('upcoming')
  const visits = useGetMyVisitsQuery()
  const prescriptions = useGetMyPrescriptionsQuery()
  const now = useNow()
  const upcoming = (appointments.currentData ?? []).filter(item => !item.cancelledAt && new Date(item.startsAt).getTime() > now).sort((a, b) => new Date(a.startsAt) - new Date(b.startsAt))
  const next = upcoming[0]
  const recent = [...(visits.currentData ?? [])].sort((a, b) => new Date(b.startedAt) - new Date(a.startedAt)).slice(0, 3)
  const metrics = [
    ['Upcoming appointments', appointments, upcoming.length, 'calendar', '/my-appointments'],
    ['Recorded visits', visits, visits.currentData?.length, 'clipboard', '/my-visits'],
    ['Prescriptions', prescriptions, prescriptions.currentData?.length, 'medication', '/my-prescriptions'],
  ]
  return <Page title="Your care, in one place." description="Appointments, visit notes, and prescriptions — all together." actions={<Link to="/doctors" className={buttonClass}><Icon name="search" />Find a doctor</Link>}>
    <PatientNavigation />
    <div className="mb-7 grid gap-4 sm:grid-cols-3 sm:gap-5">
      {metrics.map(([label, query, count, icon, to]) => <Link key={label} to={to} className={`${panelClass} flex items-center gap-5 transition-colors hover:border-primary-700`}>
        <span className="flex size-12 shrink-0 items-center justify-center rounded-control bg-primary-50 text-primary-700"><Icon name={icon} className="size-6" /></span>
        <div><p className="text-sm text-muted">{label}</p><p className="mt-1 text-3xl font-bold tracking-tight">{query.currentData && !query.error ? count : '—'}</p></div>
      </Link>)}
    </div>
    <div className="grid items-stretch gap-5 lg:grid-cols-[1.7fr_1fr]">
      <section className={panelClass} aria-labelledby="next-appointment-title">
        <h2 id="next-appointment-title" className="flex items-center gap-3"><Icon name="calendar" className="size-6 text-primary-700" />Next appointment</h2>
        <QueryState query={appointments} empty={!next} emptyMessage="You have no upcoming appointments. Find a doctor to book your next visit." />
        {next && !appointments.error ? <div className="mt-6 flex flex-wrap items-center gap-5 border-y border-line py-5">
          <div className="flex h-24 w-24 shrink-0 flex-col items-center justify-center rounded-control bg-primary-50 text-primary-800"><span className="text-4xl font-bold">{new Intl.DateTimeFormat('en-GB', { day: '2-digit', timeZone: 'Asia/Amman' }).format(new Date(next.startsAt))}</span><span className="mt-1 text-sm font-semibold uppercase">{new Intl.DateTimeFormat('en-GB', { month: 'short', timeZone: 'Asia/Amman' }).format(new Date(next.startsAt))}</span></div>
          <div className="min-w-0"><h3 className="break-words text-xl font-semibold">{next.doctorName}</h3><p className="mt-1 text-muted">{next.departmentName}</p><div className="mt-3 flex flex-wrap items-center gap-3"><p className="flex items-center gap-2 text-sm"><Icon name="clock" className="size-4" />{formatTime(next.startsAt)}–{formatTime(next.endsAt)}</p><StatusBadge status={next.status} /></div></div>
        </div> : null}
        <Link to="/my-appointments" className={`${secondaryClass} mt-5`}>View appointments<Icon name="arrow" className="size-4" /></Link>
      </section>
      <aside className="flex flex-col items-start justify-center rounded-panel border border-primary-100 bg-mint p-6 sm:p-8"><h2>Your next step</h2><p className="mt-4 max-w-sm leading-relaxed text-muted">Choose a doctor and a time that works for you.</p><Link to="/doctors" className={`${buttonClass} mt-6`}><Icon name="search" />Explore doctors</Link></aside>
    </div>
    <section className="mt-9" aria-labelledby="recent-visits-title">
      <div className="flex flex-wrap items-center justify-between gap-3"><h2 id="recent-visits-title">Recent visits</h2><Link to="/my-visits" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-primary-700">All visits<Icon name="arrow" className="size-4" /></Link></div>
      <QueryState query={visits} empty={!recent.length} emptyMessage="Your visit history will appear here after your first visit." />
      <div className="mt-4 space-y-3">{!visits.error && recent.map(visit => <article key={visit.id} className="flex flex-wrap items-center justify-between gap-5 rounded-panel border border-line bg-surface p-5 sm:p-6"><div className="flex min-w-0 items-center gap-4"><span className="flex size-11 shrink-0 items-center justify-center rounded-control bg-primary-50 text-primary-700"><Icon name="clipboard" /></span><div className="min-w-0"><h3 className="break-words font-semibold">{visit.doctorName}</h3><p className="mt-1 text-sm text-muted">{visit.departmentName}</p></div></div><p className="text-sm text-muted">{formatDate(visit.startedAt)}</p><StatusBadge status={visit.completedAt ? 'Completed' : 'InProgress'} /><Link to={`/my-visits#visit-${visit.id}`} className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-primary-700">View visit<Icon name="arrow" className="size-4" /></Link></article>)}</div>
    </section>
    {prescriptions.error ? <QueryState query={prescriptions} /> : null}
  </Page>
}
