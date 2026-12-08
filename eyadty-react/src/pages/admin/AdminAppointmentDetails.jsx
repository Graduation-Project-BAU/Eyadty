import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  useGetAdminAppointmentQuery,
  useCancelAdminAppointmentMutation,
} from '../../store/api/adminApi'
import Page from '../../components/common/Page'
import QueryState from '../../components/common/QueryState'
import StatusBadge from '../../components/common/StatusBadge'
import CancelAppointmentModal from '../../components/appointments/CancelAppointmentModal'
import { canCancel, formatDateTime, isId } from '../../utility/clinic'
import { panelClass, buttonClass, secondaryClass } from '../../utility/styles'
function AdminAppointmentDetails() {
  const { id } = useParams()
  const query = useGetAdminAppointmentQuery(id, { skip: !isId(id) })
  const [cancel, { isLoading, error, reset }] =
    useCancelAdminAppointmentMutation()
  const [confirming, setConfirming] = useState(false)
  const [feedback, setFeedback] = useState('')
  const appointment = query.currentData
  if (!isId(id)) return <Page title="Appointment not found" />
  async function confirm() {
    if (isLoading) return
    const result = await cancel(Number(id))
    if (!result.error) {
      setConfirming(false)
      setFeedback('Appointment cancelled.')
    }
  }
  return (
    <Page
      title={`Appointment #${id}`}
      actions={
        <Link className={secondaryClass} to="/admin/appointments">
          All appointments
        </Link>
      }
    >
      <QueryState query={query} />
      {appointment && !query.error ? (
        <section className={panelClass}>
          <StatusBadge status={appointment.status} />
          <dl className="mt-6 space-y-4">
            {[
              ['Patient', appointment.patientName],
              ['Doctor', appointment.doctorName],
              ['Department', appointment.departmentName],
              ['Starts', formatDateTime(appointment.startsAt)],
              ['Ends', formatDateTime(appointment.endsAt)],
              ['Cancelled', formatDateTime(appointment.cancelledAt)],
            ].map(([name, value]) => (
              <div key={name}>
                <dt className="font-semibold">{name}</dt>
                <dd className="mt-1">{value}</dd>
              </div>
            ))}
          </dl>
          {feedback ? (
            <p role="status" className="mt-5 text-primary-800">
              {feedback}
            </p>
          ) : null}
          {canCancel(appointment) ? (
            <button
              className={`${buttonClass} mt-6`}
              disabled={query.isFetching}
              onClick={() => {
                reset()
                setConfirming(true)
              }}
            >
              Cancel appointment
            </button>
          ) : null}
        </section>
      ) : null}
      {confirming && appointment ? (
        <CancelAppointmentModal
          appointment={appointment}
          pending={isLoading}
          error={error}
          onConfirm={confirm}
          onClose={() => setConfirming(false)}
        />
      ) : null}
    </Page>
  )
}
export default AdminAppointmentDetails
