import StatusBadge from '../common/StatusBadge'
import { canCancel, formatDateTime, initials } from '../../utility/clinic'
import { panelClass, secondaryClass } from '../../utility/styles'
function AppointmentCard({ appointment, onCancel }) {
  return (
    <article className={panelClass}>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex min-w-0 items-center gap-4">
          <span
            aria-hidden="true"
            className="flex size-14 shrink-0 items-center justify-center rounded-full bg-mint text-xl font-semibold text-primary-800"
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
      <p className="mt-5">
        {formatDateTime(appointment.startsAt)}–
        {formatDateTime(appointment.endsAt)}
      </p>
      {appointment.cancelledAt ? (
        <p className="mt-2 text-sm text-muted">
          Cancelled {formatDateTime(appointment.cancelledAt)}
        </p>
      ) : null}
      {canCancel(appointment) ? (
        <button
          className={`${secondaryClass} mt-5`}
          onClick={() => onCancel(appointment)}
        >
          Cancel appointment
        </button>
      ) : null}
    </article>
  )
}
export default AppointmentCard
