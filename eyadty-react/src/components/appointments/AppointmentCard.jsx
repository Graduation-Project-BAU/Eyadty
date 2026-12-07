const statusStyles = {
  Confirmed: "bg-mint text-primary-800",
  Completed: "bg-primary-50 text-primary-800",
  Cancelled: "bg-canvas text-muted",
};

function AppointmentCard({ appointment, onCancel }) {
  return (
    <article className="rounded-panel border border-line bg-surface p-6 shadow-panel sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-4 sm:gap-5">
          <span aria-hidden="true" className="flex size-14 shrink-0 items-center justify-center rounded-full bg-mint text-xl font-semibold text-primary-800 sm:size-16 sm:text-2xl">
            {appointment.initials}
          </span>
          <div className="min-w-0">
            <h3 className="text-lg font-semibold break-words sm:text-2xl">{appointment.doctorName}</h3>
            <p className="mt-1 text-muted">{appointment.department}</p>
          </div>
        </div>
        <span className={`rounded-control px-3 py-1 text-sm font-semibold ${statusStyles[appointment.status]}`}>
          {appointment.status}
        </span>
      </div>

      <div className="mt-5 flex flex-col gap-5 border-t border-line pt-5 lg:flex-row lg:items-center lg:justify-between">
        <dl className="flex flex-wrap items-center gap-x-8 gap-y-4">
          <div className="flex items-center gap-3">
            <dt>
              <span className="sr-only">Date</span>
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className="size-5 text-primary-800">
                <rect x="3" y="5" width="18" height="16" rx="2" />
                <path d="M7 3v4m10-4v4M3 11h18" />
              </svg>
            </dt>
            <dd><time dateTime={appointment.date}>{appointment.dateLabel}</time></dd>
          </div>
          <div className="flex items-center gap-3">
            <dt>
              <span className="sr-only">Time</span>
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className="size-5 text-primary-800">
                <circle cx="12" cy="12" r="9" />
                <path d="M12 7v5l4 2" />
              </svg>
            </dt>
            <dd><time dateTime={appointment.time}>{appointment.timeLabel}</time></dd>
          </div>
          <div>
            <dt className="sr-only">Visit type</dt>
            <dd className="text-muted">In-person visit</dd>
          </div>
        </dl>
        {appointment.status === "Confirmed" ? (
          <button type="button" onClick={event => onCancel(appointment, event.currentTarget)} aria-haspopup="dialog" aria-label={`Cancel appointment with ${appointment.doctorName}`} className="min-h-11 shrink-0 rounded-control border border-control-border px-4 py-2 text-sm font-semibold text-muted transition-colors hover:border-danger hover:text-danger motion-reduce:transition-none lg:w-auto">
            Cancel appointment
          </button>
        ) : null}
      </div>
    </article>
  );
}

export default AppointmentCard;
