import { messages, translate } from '../../i18n/index.js'
import { useTranslation } from 'react-i18next'
const labels = {
  Ended: messages.appointmentEnded,
  Booked: messages.booked,
  InProgress: messages.inProgress,
  Completed: messages.completed,
  Cancelled: messages.cancelled,
}
function StatusBadge({ status }) {
  useTranslation()
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-semibold ${status === "Cancelled" ? 'bg-neutral-surface text-neutral-ink' : status === "InProgress" ? 'bg-warning-surface text-warning-ink' : 'bg-mint text-primary-800'}`}
    >
      <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />{translate(labels[status] ?? status)}
    </span>
  )
}
export default StatusBadge
