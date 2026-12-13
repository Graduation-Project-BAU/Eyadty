import { translate, messages, t } from '../../i18n/index.js'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import ConfirmDialog from '../common/ConfirmDialog'
import { formatDateTime } from '../../utility/clinic'
import { secondaryClass } from '../../utility/styles'
function BookingConfirmationModal({
  appointment,
  confirmed,
  pending,
  error,
  onConfirm,
  onClose,
}) {
  useTranslation()
  return (
    <ConfirmDialog
      title={translate(confirmed ? messages.appointmentBooked : messages.confirmYourAppointment)}
      pending={pending}
      error={error}
      onConfirm={confirmed ? onClose : onConfirm}
      onClose={onClose}
      confirmLabel={translate(confirmed ? messages.done : messages.confirmBooking)}
    >
      <p className="font-semibold">{translate(appointment.doctorName)}</p>
      <p>{translate(appointment.departmentName)}</p>
      <p>
        {translate(formatDateTime(appointment.startsAt))}–
        {translate(formatDateTime(appointment.endsAt))}
      </p>
      {confirmed ? (
        <>
          <p role="status">{t('appointment')}{translate(confirmed.id)} {t('wasSaved')}</p>
          <Link to="/my-appointments" className={secondaryClass}>{t('viewMyAppointments')}</Link>
        </>
      ) : (
        <p>{t('yourAppointmentWillBeSavedOnlyAfterYou')}</p>
      )}
    </ConfirmDialog>
  )
}
export default BookingConfirmationModal
