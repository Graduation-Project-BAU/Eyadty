import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  useGetDoctorAppointmentsQuery,
  useStartVisitMutation,
  useLazyGetDoctorPatientVisitsQuery,
} from '../../store/api/doctorWorkspaceApi'
import Page from '../../components/common/Page'
import QueryState from '../../components/common/QueryState'
import StatusBadge from '../../components/common/StatusBadge'
import Pagination from '../../components/common/Pagination'
import { clinicDateKey, clinicToday, formatDate, formatTime, formatDateTime } from '../../utility/clinic'
import Icon from '../../components/common/Icon'
import { getApiError } from '../../utility/apiError'
import {
  panelClass,
  inputClass,
  buttonClass,
  secondaryClass,
} from '../../utility/styles'
function DoctorAppointments() {
  const [filter, setFilter] = useState('')
  const [search, setSearch] = useState('')
  const [date, setDate] = useState('')
  const [status, setStatus] = useState('')
  const [page, setPage] = useState(1)
  const query = useGetDoctorAppointmentsQuery(filter)
  const [startVisit, { isLoading, error }] = useStartVisitMutation()
  const [loadVisits, { isFetching: opening }] = useLazyGetDoctorPatientVisitsQuery()
  const [openingId, setOpeningId] = useState(null)
  const [openError, setOpenError] = useState('')
  const pending = isLoading || opening
  const navigate = useNavigate()
  async function start(appointment) {
    if (pending) return
    setOpeningId(appointment.id)
    setOpenError('')
    const result = await startVisit(appointment.id)
    if (!result.error)
      navigate(
        `/doctor/patients/${appointment.patientId}/visits/${result.data.id}`,
      )
  }
  async function openVisit(appointment) {
    if (pending) return
    setOpeningId(appointment.id)
    setOpenError('')
    const result = await loadVisits(appointment.patientId, false)
    if (result.error) { setOpenError(getApiError(result.error)); return }
    const visit = result.data?.find(item => item.appointmentId === appointment.id)
    if (!visit) { setOpenError('The visit could not be found. Refresh the appointments and try again.'); return }
    navigate(`/doctor/patients/${appointment.patientId}/visits/${visit.id}`)
  }
  const appointments = (query.currentData ?? []).filter(appointment =>
    (!date || clinicDateKey(appointment.startsAt) === date) &&
    (!status || appointment.status === status) &&
    `${appointment.patientName} ${appointment.id}`.toLowerCase().includes(search.trim().toLowerCase()),
  )
  const pageSize = 10
  const currentPage = Math.min(page, Math.max(1, Math.ceil(appointments.length / pageSize)))
  const filtered = Boolean(filter || search || date || status)
  function clearFilters() {
    setFilter(''); setSearch(''); setDate(''); setStatus(''); setPage(1)
  }
  return (
    <Page
      title="My clinic appointments"
      description="Start a booked visit or open the patient’s existing clinical record."
      actions={
        <button
          className={secondaryClass}
          disabled={query.isFetching}
          onClick={query.refetch}
        >
          Refresh
        </button>
      }
    >
      <div className="mb-5 grid items-end gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <label className="block">
        <span className="mb-2 block font-semibold">Filter appointments</span>
        <select
          value={filter}
          onChange={(event) => { setFilter(event.target.value); setPage(1) }}
          className={inputClass}
        >
          <option value="">All appointments</option>
          <option value="upcoming">Upcoming</option>
          <option value="past">Past</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </label>
      <label>
        <span className="mb-2 block font-semibold">Search patient</span>
        <input type="search" value={search} onChange={event => { setSearch(event.target.value); setPage(1) }} placeholder="Patient name or appointment number" className={inputClass} />
      </label>
      <label>
        <span className="mb-2 block font-semibold">Appointment date</span>
        <input type="date" value={date} onChange={event => { setDate(event.target.value); setPage(1) }} className={inputClass} />
      </label>
      <label>
        <span className="mb-2 block font-semibold">Visit status</span>
        <select value={status} onChange={event => { setStatus(event.target.value); setPage(1) }} className={inputClass}>
          <option value="">All statuses</option>
          <option value="Booked">Booked</option>
          <option value="InProgress">In progress</option>
          <option value="Completed">Completed</option>
          <option value="Cancelled">Cancelled</option>
        </select>
      </label>
      </div>
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <button type="button" className={secondaryClass} onClick={() => { clearFilters(); setDate(clinicToday()) }}>Today’s appointments</button>
        {filtered ? <button type="button" className={secondaryClass} onClick={clearFilters}>Clear filters</button> : null}
        {query.currentData && !query.error ? <p role="status" className="text-sm text-muted">{appointments.length} appointments found · Clinic time (Asia/Amman)</p> : null}
      </div>
      {error || openError ? (
        <p role="alert" className="mb-5 text-danger">
          {openError || getApiError(error)}
        </p>
      ) : null}
      <QueryState
        query={query}
        empty={!appointments.length}
        emptyMessage="No appointments found."
      />
      <div className="space-y-5">
        {!query.error &&
          appointments.slice((currentPage - 1) * pageSize, currentPage * pageSize).map((appointment) => (
            <article key={appointment.id} className={panelClass}>
              <div className="flex flex-wrap justify-between gap-4">
                <h2 className="text-xl font-semibold">
                  {appointment.patientName}
                </h2>
                <StatusBadge status={appointment.status} />
              </div>
              <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm"><p className="flex items-center gap-2"><Icon name="calendar" className="size-4 text-primary-700" />{formatDate(appointment.startsAt)}</p><p className="flex items-center gap-2"><Icon name="clock" className="size-4 text-primary-700" />{formatTime(appointment.startsAt)}–{formatTime(appointment.endsAt)}</p><p className="text-muted">Appointment #{appointment.id}</p></div>
              {appointment.cancelledAt ? (
                <p className="mt-2 text-muted">
                  Cancelled {formatDateTime(appointment.cancelledAt)}
                </p>
              ) : null}
              <div className="mt-5 flex flex-wrap gap-3">
                <Link
                  to={`/doctor/patients/${appointment.patientId}`}
                  className={secondaryClass}
                >
                  Patient record
                </Link>
                {appointment.status === 'Booked' ? (
                  <button
                    disabled={pending}
                    className={buttonClass}
                    onClick={() => start(appointment)}
                  >
                    {isLoading && openingId === appointment.id ? 'Starting…' : 'Start visit'}
                  </button>
                ) : null}
                {appointment.status === 'InProgress' || appointment.status === 'Completed' ? <button type="button" disabled={pending} className={appointment.status === 'InProgress' ? buttonClass : secondaryClass} onClick={() => openVisit(appointment)}>{opening && openingId === appointment.id ? 'Opening…' : appointment.status === 'InProgress' ? 'Continue visit' : 'View visit'}<Icon name="arrow" className="size-4" /></button> : null}
              </div>
            </article>
          ))}
      </div>
      {!query.error && appointments.length > pageSize ? <Pagination page={currentPage} pageSize={pageSize} totalCount={appointments.length} onChange={setPage} disabled={query.isFetching} /> : null}
    </Page>
  )
}
export default DoctorAppointments
