import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  useGetDoctorAppointmentsQuery,
  useStartVisitMutation,
} from '../../store/api/doctorWorkspaceApi'
import Page from '../../components/common/Page'
import QueryState from '../../components/common/QueryState'
import StatusBadge from '../../components/common/StatusBadge'
import { formatDateTime } from '../../utility/clinic'
import { getApiError } from '../../utility/apiError'
import {
  panelClass,
  inputClass,
  buttonClass,
  secondaryClass,
} from '../../utility/styles'
function DoctorAppointments() {
  const [filter, setFilter] = useState('')
  const query = useGetDoctorAppointmentsQuery(filter)
  const [startVisit, { isLoading, error }] = useStartVisitMutation()
  const navigate = useNavigate()
  async function start(appointment) {
    if (isLoading) return
    const result = await startVisit(appointment.id)
    if (!result.error)
      navigate(
        `/doctor/patients/${appointment.patientId}/visits/${result.data.id}`,
      )
  }
  const appointments = query.currentData ?? []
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
      <label className="mb-6 block max-w-sm">
        <span className="mb-2 block font-semibold">Filter appointments</span>
        <select
          value={filter}
          onChange={(event) => setFilter(event.target.value)}
          className={inputClass}
        >
          <option value="">All appointments</option>
          <option value="upcoming">Upcoming</option>
          <option value="past">Past</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </label>
      {error ? (
        <p role="alert" className="mb-5 text-danger">
          {getApiError(error)}
        </p>
      ) : null}
      <QueryState
        query={query}
        empty={!appointments.length}
        emptyMessage="No appointments found."
      />
      <div className="space-y-5">
        {!query.error &&
          appointments.map((appointment) => (
            <article key={appointment.id} className={panelClass}>
              <div className="flex flex-wrap justify-between gap-4">
                <h2 className="text-xl font-semibold">
                  {appointment.patientName}
                </h2>
                <StatusBadge status={appointment.status} />
              </div>
              <p className="mt-4">
                {formatDateTime(appointment.startsAt)}–
                {formatDateTime(appointment.endsAt)}
              </p>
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
                  Open patient record
                </Link>
                {appointment.status === 'Booked' ? (
                  <button
                    disabled={isLoading}
                    className={buttonClass}
                    onClick={() => start(appointment)}
                  >
                    {isLoading ? 'Starting…' : 'Start visit'}
                  </button>
                ) : null}
              </div>
            </article>
          ))}
      </div>
    </Page>
  )
}
export default DoctorAppointments
