const labels = {
  Booked: 'Booked',
  InProgress: 'In progress',
  Completed: 'Completed',
  Cancelled: 'Cancelled',
}
function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-semibold ${status === 'Cancelled' ? 'bg-slate-100 text-slate-600' : status === 'InProgress' ? 'bg-amber-50 text-amber-800' : 'bg-mint text-primary-800'}`}
    >
      <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />{labels[status] ?? status}
    </span>
  )
}
export default StatusBadge
