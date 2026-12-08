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
  return (
    <ConfirmDialog
      title={confirmed ? 'Appointment booked' : 'Confirm your appointment'}
      pending={pending}
      error={error}
      onConfirm={confirmed ? onClose : onConfirm}
      onClose={onClose}
      confirmLabel={confirmed ? 'Done' : 'Confirm booking'}
    >
      <p className="font-semibold">{appointment.doctorName}</p>
      <p>{appointment.departmentName}</p>
      <p>
        {formatDateTime(appointment.startsAt)}–
        {formatDateTime(appointment.endsAt)}
      </p>
      {confirmed ? (
        <>
          <p role="status">Appointment #{confirmed.id} was saved.</p>
          <Link to="/my-appointments" className={secondaryClass}>
            View my appointments
          </Link>
        </>
      ) : (
        <p>Your appointment will be saved only after you confirm.</p>
      )}
    </ConfirmDialog>
  )
}
export default BookingConfirmationModal
