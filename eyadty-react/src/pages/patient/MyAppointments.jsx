import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  useGetMyAppointmentsQuery,
  useCancelAppointmentMutation,
} from '../../store/api/appointmentsApi'
import Page from '../../components/common/Page'
import QueryState from '../../components/common/QueryState'
import AppointmentCard from '../../components/appointments/AppointmentCard'
import CancelAppointmentModal from '../../components/appointments/CancelAppointmentModal'
import { secondaryClass, inputClass } from '../../utility/styles'
import Pagination from '../../components/common/Pagination'
import useNow from '../../hooks/useNow'
function MyAppointments() {
  const now = useNow()
  const [filter, setFilter] = useState('')
  const [search, setSearch] = useState('')
  const [sort, setSort] = useState('newest')
  const [page, setPage] = useState(1)
  const query = useGetMyAppointmentsQuery(filter)
  const [selected, setSelected] = useState(null)
  const [feedback, setFeedback] = useState('')
  const [cancel, { isLoading, error, reset }] = useCancelAppointmentMutation()
  async function confirm() {
    if (isLoading) return
    const result = await cancel(selected.id)
    if (!result.error) {
      setSelected(null)
      setFeedback('Your appointment was cancelled.')
    }
  }
  const appointments = (query.currentData ?? []).filter(appointment =>
    `${appointment.doctorName} ${appointment.specialty} ${appointment.departmentName} ${appointment.id}`.toLowerCase().includes(search.trim().toLowerCase()),
  ).sort((a, b) => sort === 'oldest' ? new Date(a.startsAt) - new Date(b.startsAt) : new Date(b.startsAt) - new Date(a.startsAt))
  const pageSize = 10
  const currentPage = Math.min(page, Math.max(1, Math.ceil(appointments.length / pageSize)))
  return (
    <Page
      title="My appointments"
      description="Your saved appointments, shown in clinic time (Asia/Amman)."
      actions={
        <Link className={secondaryClass} to="/doctors">
          Find a doctor
        </Link>
      }
    >
      <div className="mb-6 flex flex-wrap items-end gap-4">
        <label className="block">
          <span className="mb-2 block font-semibold">Filter appointments</span>
          <select
            value={filter}
            onChange={(event) => { setFilter(event.target.value); setSort(event.target.value === 'upcoming' ? 'oldest' : 'newest'); setPage(1) }}
            className={inputClass}
          >
            <option value="">All appointments</option>
            <option value="upcoming">Upcoming</option>
            <option value="past">Past</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </label>
        <label className="block min-w-0 flex-1 sm:min-w-64">
          <span className="mb-2 block font-semibold">Search appointments</span>
          <input type="search" value={search} onChange={event => { setSearch(event.target.value); setPage(1) }} placeholder="Doctor, department, or appointment number" className={inputClass} />
        </label>
        <label>
          <span className="mb-2 block font-semibold">Sort by date</span>
          <select value={sort} onChange={event => { setSort(event.target.value); setPage(1) }} className={inputClass}>
            <option value="newest">Latest first</option>
            <option value="oldest">Earliest first</option>
          </select>
        </label>
        <button
          className={secondaryClass}
          disabled={query.isFetching}
          onClick={query.refetch}
        >
          Refresh
        </button>
      </div>
      {query.currentData && !query.error ? <p role="status" className="mb-5 text-sm text-muted">{appointments.length} appointments found</p> : null}
      <p className="mb-5 text-sm leading-relaxed text-muted">Calendar downloads are a copy of your appointment. Check Eyadty for changes or cancellations.</p>
      {search || filter ? <button type="button" className={`${secondaryClass} mb-5`} onClick={() => { setSearch(''); setFilter(''); setPage(1) }}>Clear filters</button> : null}
      {feedback ? (
        <p role="status" className="mb-6 text-primary-800">
          {feedback}
        </p>
      ) : null}
      <QueryState
        query={query}
        empty={!appointments.length}
        emptyMessage="No appointments found for this filter."
      />
      <div className="space-y-5">
        {!query.error &&
          appointments.slice((currentPage - 1) * pageSize, currentPage * pageSize).map((appointment) => (
            <AppointmentCard
              key={appointment.id}
              appointment={appointment}
              now={now}
              onCancel={(value) => {
                reset()
                setSelected(value)
                setFeedback('')
              }}
            />
          ))}
      </div>
      {!query.error && appointments.length > pageSize ? <Pagination page={currentPage} pageSize={pageSize} totalCount={appointments.length} onChange={setPage} disabled={query.isFetching} /> : null}
      {selected ? (
        <CancelAppointmentModal
          appointment={selected}
          pending={isLoading}
          error={error}
          onClose={() => {
            if (!isLoading) setSelected(null)
          }}
          onConfirm={confirm}
        />
      ) : null}
    </Page>
  )
}
export default MyAppointments
