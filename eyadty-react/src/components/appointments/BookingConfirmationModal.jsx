import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ROUTES } from "../../utility/constants";

function BookingConfirmationModal({ appointment, onClose }) {
  const dialogRef = useRef(null);
  const headingRef = useRef(null);
  const [isConfirmed, setIsConfirmed] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    const previousOverflow = document.body.style.overflow;
    if (!dialog.open) dialog.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  function handleConfirm() {
    // Preview only: no request, persistence, or real appointment creation.
    setIsConfirmed(true);
    headingRef.current.focus();
  }

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      aria-labelledby="booking-confirmation-heading"
      aria-describedby="booking-confirmation-description"
      className="fixed inset-0 m-auto max-h-[calc(100dvh_-_2rem)] w-[calc(100%_-_2rem)] max-w-lg overflow-y-auto rounded-panel border border-line bg-surface p-6 text-ink shadow-2xl backdrop:bg-ink/50 sm:p-8"
    >
      <div className="flex items-start justify-between gap-4">
        <h2 ref={headingRef} id="booking-confirmation-heading" tabIndex={-1} className="pt-1 text-2xl font-semibold tracking-tight outline-none">
          {isConfirmed ? "Booking preview complete" : "Confirm your appointment"}
        </h2>
        <button type="button" onClick={onClose} aria-label="Close booking confirmation" className="-mt-1 -mr-2 flex size-11 shrink-0 items-center justify-center rounded-control text-muted transition-colors hover:bg-primary-50 hover:text-ink motion-reduce:transition-none">
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" className="size-6"><path d="m6 6 12 12M18 6 6 18" /></svg>
        </button>
      </div>
      <p id="booking-confirmation-description" className="mt-3 text-muted">
        {isConfirmed ? "You’ve finished the booking preview. No appointment has been created." : "Please review your visit details before confirming."}
      </p>

      <div className="mt-6 border-t border-line pt-6">
        <div className="flex items-center gap-4">
          <span aria-hidden="true" className="flex size-16 shrink-0 items-center justify-center rounded-full bg-mint text-2xl font-semibold text-primary-800">{appointment.initials}</span>
          <div className="min-w-0">
            <h3 className="text-xl font-semibold break-words">{appointment.doctorName}</h3>
            <p className="mt-1 text-sm text-muted">{appointment.specialty} · {appointment.department}</p>
          </div>
        </div>

        <dl className="mt-7 space-y-5">
          <div className="flex items-start gap-4">
            <dt><span className="sr-only">Date</span><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className="size-6 text-primary-800"><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M7 3v4m10-4v4M3 11h18" /></svg></dt>
            <dd><time dateTime={appointment.date}>{appointment.dateLabel}</time></dd>
          </div>
          <div className="flex items-center gap-4">
            <dt><span className="sr-only">Time</span><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className="size-6 text-primary-800"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l4 2" /></svg></dt>
            <dd>{appointment.time}</dd>
          </div>
          <div className="flex items-center gap-4">
            <dt><span className="sr-only">Visit type</span><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className="size-6 text-primary-800"><path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z" /><circle cx="12" cy="10" r="2.5" /></svg></dt>
            <dd>In-person visit</dd>
          </div>
        </dl>
      </div>

      <p className="mt-6 border-t border-line pt-5 text-sm text-muted">
        {isConfirmed ? "Explore the sample appointments in My appointments." : "Preview only. Confirming will not create a real booking."}
      </p>
      <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row">
        <button type="button" onClick={onClose} className="min-h-12 flex-1 rounded-control border border-primary-700 px-5 py-3 font-semibold text-primary-800 transition-colors hover:bg-primary-50 motion-reduce:transition-none">
          {isConfirmed ? "Close" : "Back"}
        </button>
        {isConfirmed ? (
          <Link to={ROUTES.MY_APPOINTMENTS} className="inline-flex min-h-12 flex-[1.6] items-center justify-center rounded-control bg-primary-700 px-5 py-3 text-center font-semibold text-white transition-colors hover:bg-primary-800 motion-reduce:transition-none">View my appointments</Link>
        ) : (
          <button type="button" onClick={handleConfirm} className="min-h-12 flex-[1.6] rounded-control bg-primary-700 px-5 py-3 font-semibold text-white transition-colors hover:bg-primary-800 motion-reduce:transition-none">Confirm booking</button>
        )}
      </div>
    </dialog>
  );
}

export default BookingConfirmationModal;
