import { t, translate } from '../../i18n/index.js'
import { useTranslation } from 'react-i18next'
import ConfirmDialog from '../common/ConfirmDialog'
import { formatDateTime } from '../../utility/clinic'
function CancelAppointmentModal({
  appointment,
  pending,
  error,
  onClose,
  onConfirm,
}) {
  useTranslation()
  return (
    <ConfirmDialog
      title={t('cancelThisAppointment')}
      pending={pending}
      error={error}
      onClose={onClose}
      onConfirm={onConfirm}
      confirmLabel={t('cancelAppointment')}
    >
      <p className="font-semibold">{translate(appointment.doctorName)}</p>
      <p>{translate(appointment.departmentName)}</p>
      <p>{translate(formatDateTime(appointment.startsAt))}</p>
      <p>{t('thisCancelsTheSavedAppointmentAndReleasesIts')}</p>
    </ConfirmDialog>
  )
}
export default CancelAppointmentModal
