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
function MyAppointments() {
  const [filter, setFilter] = useState('')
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
  const appointments = query.currentData ?? []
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
            onChange={(event) => setFilter(event.target.value)}
            className={inputClass}
          >
            <option value="">All appointments</option>
            <option value="upcoming">Upcoming</option>
            <option value="past">Past</option>
            <option value="cancelled">Cancelled</option>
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
          appointments.map((appointment) => (
            <AppointmentCard
              key={appointment.id}
              appointment={appointment}
              onCancel={(value) => {
                reset()
                setSelected(value)
                setFeedback('')
              }}
            />
          ))}
      </div>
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
