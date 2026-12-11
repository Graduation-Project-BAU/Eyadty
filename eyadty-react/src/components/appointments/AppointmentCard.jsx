import { Link } from 'react-router-dom'
import StatusBadge from '../common/StatusBadge'
import Icon from '../common/Icon'
import { canCancel, formatDateTime, formatDate, formatTime, initials } from '../../utility/clinic'
import { panelClass, secondaryClass, dangerClass } from '../../utility/styles'
import { downloadAppointmentCalendar } from '../../utility/appointmentCalendar'
function AppointmentCard({ appointment, onCancel, now }) {
  return (
    <article className={panelClass}>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex min-w-0 items-center gap-4">
          <span
            aria-hidden="true"
            className="flex size-14 shrink-0 items-center justify-center rounded-panel bg-mint text-xl font-semibold text-primary-800"
          >
            {initials(appointment.doctorName)}
          </span>
          <div className="min-w-0">
            <h2 className="break-words text-xl font-semibold">
              {appointment.doctorName}
            </h2>
            <p className="mt-2 text-muted">
              {appointment.specialty} · {appointment.departmentName}
            </p>
          </div>
        </div>
        <StatusBadge status={appointment.status} />
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3 border-y border-line py-4 text-sm"><p className="flex items-center gap-2"><Icon name="calendar" className="size-4 text-primary-700" />{formatDate(appointment.startsAt)}</p><p className="flex items-center gap-2"><Icon name="clock" className="size-4 text-primary-700" />{formatTime(appointment.startsAt)}–{formatTime(appointment.endsAt)}</p><p className="text-muted">Appointment #{appointment.id}</p></div>
      {appointment.cancelledAt ? (
        <p className="mt-2 text-sm text-muted">
          Cancelled {formatDateTime(appointment.cancelledAt)}
        </p>
      ) : null}
      <div className="mt-5 flex flex-wrap gap-3">
      <Link to={`/doctors/${appointment.doctorId}`} className={secondaryClass}>Doctor profile<Icon name="arrow" className="size-4" /></Link>
      {!appointment.cancelledAt && new Date(appointment.endsAt).getTime() > now ? (
        <button type="button" className={secondaryClass} onClick={() => downloadAppointmentCalendar(appointment)}>
          Add to calendar
        </button>
      ) : null}
      {canCancel(appointment, now) ? (
        <button
          className={dangerClass}
          onClick={() => onCancel(appointment)}
        >
          Cancel appointment
        </button>
      ) : null}
      </div>
    </article>
  )
}
export default AppointmentCard
