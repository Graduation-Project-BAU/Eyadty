import { useEffect, useRef } from "react";

function CancelAppointmentModal({ appointment, onClose, onConfirm }) {
  const dialogRef = useRef(null);
  const keepButtonRef = useRef(null);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    if (!dialogRef.current.open) dialogRef.current.showModal();
    document.body.style.overflow = "hidden";
    keepButtonRef.current.focus();

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      aria-labelledby="cancel-appointment-heading"
      aria-describedby="cancel-appointment-description"
      className="fixed inset-0 m-auto max-h-[calc(100dvh_-_2rem)] w-[calc(100%_-_2rem)] max-w-lg overflow-y-auto rounded-panel border border-line bg-surface p-6 text-ink shadow-2xl backdrop:bg-ink/50 sm:p-8"
    >
      <div className="flex items-start justify-between gap-4">
        <h2 id="cancel-appointment-heading" className="pt-1 text-2xl font-semibold tracking-tight">
          Cancel your appointment?
        </h2>
        <button type="button" onClick={onClose} aria-label="Close cancellation dialog" className="-mt-1 -mr-2 flex size-11 shrink-0 items-center justify-center rounded-control text-muted transition-colors hover:bg-primary-50 hover:text-ink motion-reduce:transition-none">
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" className="size-6">
            <path d="m6 6 12 12M18 6 6 18" />
          </svg>
        </button>
      </div>

      <p id="cancel-appointment-description" className="mt-3 text-muted">
        Please review the visit below before cancelling. You can keep your appointment if you change your mind.
      </p>

      <div className="mt-6 border-t border-line pt-6">
        <div className="flex items-center gap-4">
          <span aria-hidden="true" className="flex size-16 shrink-0 items-center justify-center rounded-full bg-mint text-2xl font-semibold text-primary-800">
            {appointment.initials}
          </span>
          <div className="min-w-0">
            <h3 className="text-xl font-semibold break-words">{appointment.doctorName}</h3>
            <p className="mt-1 text-sm text-muted">{appointment.department}</p>
          </div>
        </div>

        <dl className="mt-6 space-y-4">
          <div className="flex flex-wrap justify-between gap-2">
            <dt className="text-muted">Date</dt>
            <dd className="font-medium"><time dateTime={appointment.date}>{appointment.dateLabel}</time></dd>
          </div>
          <div className="flex flex-wrap justify-between gap-2">
            <dt className="text-muted">Time</dt>
            <dd className="font-medium"><time dateTime={appointment.time}>{appointment.timeLabel}</time></dd>
          </div>
          <div className="flex flex-wrap justify-between gap-2">
            <dt className="text-muted">Visit type</dt>
            <dd className="font-medium">In-person visit</dd>
          </div>
        </dl>
      </div>

      <p className="mt-6 border-t border-line pt-5 text-sm text-muted">
        Preview only. This changes the sample appointment for this visit to the page; no real booking will be cancelled.
      </p>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <button ref={keepButtonRef} type="button" onClick={onClose} className="min-h-12 flex-1 rounded-control border border-primary-700 px-4 py-3 font-semibold text-primary-800 transition-colors hover:bg-primary-50 motion-reduce:transition-none">
          Keep appointment
        </button>
        <button type="button" onClick={onConfirm} className="min-h-12 flex-1 rounded-control bg-danger px-4 py-3 font-semibold text-white transition-colors hover:bg-danger/90 motion-reduce:transition-none">
          Cancel appointment
        </button>
      </div>
    </dialog>
  );
}

export default CancelAppointmentModal;
