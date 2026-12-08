const labels = {
  Booked: 'Booked',
  InProgress: 'In progress',
  Completed: 'Completed',
  Cancelled: 'Cancelled',
}
function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex rounded-control px-3 py-1 text-sm font-semibold ${status === 'Cancelled' ? 'bg-canvas text-muted' : 'bg-mint text-primary-800'}`}
    >
      {labels[status] ?? status}
    </span>
  )
}
export default StatusBadge
