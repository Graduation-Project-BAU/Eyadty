import { translate, t } from '../../i18n/index.js'
import { useTranslation } from 'react-i18next'
import { useState } from 'react'
import VisitRating from '../visits/VisitRating'
import { Link } from 'react-router-dom'
import StatusBadge from '../common/StatusBadge'
import Icon from '../common/Icon'
import { appointmentStatus, canCancel, formatDateTime, formatDate, formatTime, initials } from '../../utility/clinic'
import { panelClass, secondaryClass, dangerClass } from '../../utility/styles'
import { downloadAppointmentCalendar } from '../../utility/appointmentCalendar'
function AppointmentCard({ appointment, onCancel, now }) {
  useTranslation()
  const [ratingOpen, setRatingOpen] = useState(false)
  const canRate = !appointment.cancelledAt && (appointment.status === 'Completed' || new Date(appointment.endsAt).getTime() <= now)
  return (
    <article className={panelClass}>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex min-w-0 items-center gap-4">
          <span
            aria-hidden="true"
            className="flex size-14 shrink-0 items-center justify-center rounded-panel bg-mint text-xl font-semibold text-primary-800"
          >
            {translate(initials(appointment.doctorName))}
          </span>
          <div className="min-w-0">
            <h2 className="break-words text-xl font-semibold">
              {translate(appointment.doctorName)}
            </h2>
            <p className="mt-2 text-muted">
              {translate(appointment.specialty)} · {translate(appointment.departmentName)}
            </p>
          </div>
        </div>
        <StatusBadge status={appointmentStatus(appointment, now)} />
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3 border-y border-line py-4 text-sm"><p className="flex items-center gap-2"><Icon name="calendar" className="size-4 text-primary-700" />{translate(formatDate(appointment.startsAt))}</p><p className="flex items-center gap-2"><Icon name="clock" className="size-4 text-primary-700" />{translate(formatTime(appointment.startsAt))}–{translate(formatTime(appointment.endsAt))}</p><p className="text-muted">{t('appointment')}{translate(appointment.id)}</p></div>
      {appointment.cancelledAt ? (
        <p className="mt-2 text-sm text-muted">{t('cancelled')}{translate(formatDateTime(appointment.cancelledAt))}
        </p>
      ) : null}
      <div className="mt-5 flex flex-wrap gap-3">
      {canRate ? <button type="button" className={secondaryClass} aria-expanded={ratingOpen} onClick={() => setRatingOpen(value => !value)}>{t('rateDoctorNow')}</button> : null}
      <Link to="/location" className={secondaryClass}>{t('locationTitle')}</Link>
      <Link to={`/doctors/${appointment.doctorId}`} className={secondaryClass}>{t('doctorProfile')}<Icon name="arrow" className="size-4" /></Link>
      {!appointment.cancelledAt && new Date(appointment.endsAt).getTime() > now ? (
        <button type="button" className={secondaryClass} onClick={() => downloadAppointmentCalendar(appointment)}>{t('addToCalendar')}</button>
      ) : null}
      {canCancel(appointment, now) ? (
        <button
          className={dangerClass}
          onClick={() => onCancel(appointment)}
        >{t('cancelAppointment')}</button>
      ) : null}
      </div>
      {canRate && ratingOpen ? <VisitRating appointmentId={appointment.id} /> : null}
    </article>
  )
}
export default AppointmentCard
