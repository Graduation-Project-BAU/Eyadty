import { t, messages, translate } from '../../i18n/index.js'
import { useTranslation } from 'react-i18next'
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
  useTranslation()
  const { id } = useParams()
  const query = useGetAdminAppointmentQuery(id, { skip: !isId(id) })
  const [cancel, { isLoading, error, reset }] =
    useCancelAdminAppointmentMutation()
  const [confirming, setConfirming] = useState(false)
  const [feedback, setFeedback] = useState('')
  const appointment = query.currentData
  if (!isId(id)) return <Page title={t('appointmentNotFound')} />
  async function confirm() {
    if (isLoading) return
    const result = await cancel(Number(id))
    if (!result.error) {
      setConfirming(false)
      setFeedback(messages.appointmentCancelled)
    }
  }
  return (
    <Page
      title={t('appointment2', { value0: translate(id) })}
      actions={
        <Link className={secondaryClass} to="/admin/appointments">{t('allAppointments')}</Link>
      }
    >
      <QueryState query={query} />
      {appointment && !query.error ? (
        <section className={panelClass}>
          <StatusBadge status={appointment.status} />
          <dl className="mt-6 space-y-4">
            {[
              [messages.patient, appointment.patientName],
              [messages.doctor, appointment.doctorName],
              [messages.department, appointment.departmentName],
              [messages.starts, formatDateTime(appointment.startsAt)],
              [messages.ends, formatDateTime(appointment.endsAt)],
              [messages.cancelled, formatDateTime(appointment.cancelledAt)],
            ].map(([name, value]) => (
              <div key={name}>
                <dt className="font-semibold">{translate(name)}</dt>
                <dd className="mt-1">{translate(value)}</dd>
              </div>
            ))}
          </dl>
          {feedback ? (
            <p role="status" className="mt-5 text-primary-800">
              {translate(feedback)}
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
            >{t('cancelAppointment')}</button>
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
