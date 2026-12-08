import ConfirmDialog from '../common/ConfirmDialog'
import { formatDateTime } from '../../utility/clinic'
function CancelAppointmentModal({
  appointment,
  pending,
  error,
  onClose,
  onConfirm,
}) {
  return (
    <ConfirmDialog
      title="Cancel this appointment?"
      pending={pending}
      error={error}
      onClose={onClose}
      onConfirm={onConfirm}
      confirmLabel="Cancel appointment"
    >
      <p className="font-semibold">{appointment.doctorName}</p>
      <p>{appointment.departmentName}</p>
      <p>{formatDateTime(appointment.startsAt)}</p>
      <p>This cancels the saved appointment and releases its time slot.</p>
    </ConfirmDialog>
  )
}
export default CancelAppointmentModal
