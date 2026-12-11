import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useGetAdminAppointmentsQuery } from '../../store/api/adminApi'
import { useGetDoctorsQuery } from '../../store/api/doctorsApi'
import Page from '../../components/common/Page'
import QueryState from '../../components/common/QueryState'
import Pagination from '../../components/common/Pagination'
import StatusBadge from '../../components/common/StatusBadge'
import { clinicToday, formatDateTime } from '../../utility/clinic'
import { panelClass, inputClass, secondaryClass } from '../../utility/styles'
function AdminAppointments() {
  const [filters, setFilters] = useState({
    page: 1,
    filter: '',
    date: '',
    doctorId: '',
  })
  const params = Object.fromEntries(
    Object.entries(filters).filter(([, value]) => value !== ''),
  )
  const query = useGetAdminAppointmentsQuery(params)
  const doctors = useGetDoctorsQuery()
  function change(event) {
    setFilters((previous) => ({
      ...previous,
      [event.target.name]: event.target.value,
      page: 1,
    }))
  }
  return (
    <Page
      title="Clinic appointments"
      description="Administrative appointment details without clinical notes."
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
      <div className="mb-6 grid gap-4 md:grid-cols-3">
        <label>
          <span className="mb-2 block font-semibold">Date</span>
          <input
            className={inputClass}
            type="date"
            name="date"
            value={filters.date}
            onChange={change}
            onInput={change}
          />
        </label>
        <label>
          <span className="mb-2 block font-semibold">Doctor</span>
          <select
            className={inputClass}
            name="doctorId"
            value={filters.doctorId}
            onChange={change}
          >
            <option value="">All doctors</option>
            {doctors.currentData?.map((doctor) => (
              <option key={doctor.id} value={doctor.id}>
                {doctor.fullName}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span className="mb-2 block font-semibold">Filter</span>
          <select
            className={inputClass}
            name="filter"
            value={filters.filter}
            onChange={change}
          >
            <option value="">All appointments</option>
            <option value="upcoming">Upcoming</option>
            <option value="past">Past</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </label>
      </div>
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <button type="button" className={secondaryClass} onClick={() => setFilters(previous => ({ ...previous, date: clinicToday(), filter: '', page: 1 }))}>Today’s appointments</button>
        {filters.date || filters.doctorId || filters.filter ? <button type="button" className={secondaryClass} onClick={() => setFilters({ page: 1, date: '', doctorId: '', filter: '' })}>Clear filters</button> : null}
        <p className="text-sm text-muted">All dates use clinic time (Asia/Amman).</p>
      </div>
      {query.currentData && !query.error ? <p role="status" className="mb-5 text-sm text-muted">{query.currentData.totalCount} appointments match these filters.</p> : null}
      {doctors.error ? <QueryState query={doctors} /> : null}
      <QueryState
        query={query}
        empty={!query.currentData?.items.length}
        emptyMessage="No appointments match these filters."
      />
      <div className="space-y-4">
        {!query.error &&
          query.currentData?.items.map((appointment) => (
            <article key={appointment.id} className={panelClass}>
              <div className="flex flex-wrap justify-between gap-4">
                <h2 className="text-xl font-semibold">
                  Appointment #{appointment.id}
                </h2>
                <StatusBadge status={appointment.status} />
              </div>
              <p className="mt-3">
                {appointment.patientName} · {appointment.doctorName}
              </p>
              <p className="mt-2">
                {appointment.departmentName} ·{' '}
                {formatDateTime(appointment.startsAt)}
              </p>
              <Link
                to={`/admin/appointments/${appointment.id}`}
                className={`${secondaryClass} mt-4`}
              >
                View appointment #{appointment.id}
              </Link>
            </article>
          ))}
      </div>
      {query.currentData && !query.error ? (
        <Pagination
          page={filters.page}
          totalCount={query.currentData.totalCount}
          onChange={(page) => setFilters((previous) => ({ ...previous, page }))}
          disabled={query.isFetching}
        />
      ) : null}
    </Page>
  )
}
export default AdminAppointments
