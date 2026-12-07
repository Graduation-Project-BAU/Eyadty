import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import AppointmentCard from "../../components/appointments/AppointmentCard";
import CancelAppointmentModal from "../../components/appointments/CancelAppointmentModal";
import { ROUTES } from "../../utility/constants";

// Fixed sample records for the design preview; no patient data or API calls.
const sampleAppointments = [
  { id: 1, initials: "OK", doctorName: "Dr. Omar Khalil", department: "Cardiology", date: "2026-12-14", dateLabel: "14 Dec 2026", time: "10:30", timeLabel: "10:30 AM", status: "Confirmed", group: "upcoming" },
  { id: 2, initials: "SA", doctorName: "Dr. Sara Ahmad", department: "Dermatology", date: "2026-12-17", dateLabel: "17 Dec 2026", time: "11:00", timeLabel: "11:00 AM", status: "Confirmed", group: "upcoming" },
  { id: 3, initials: "LH", doctorName: "Dr. Lina Haddad", department: "Pediatrics", date: "2026-11-26", dateLabel: "26 Nov 2026", time: "09:00", timeLabel: "09:00 AM", status: "Completed", group: "past" },
  { id: 4, initials: "YN", doctorName: "Dr. Yousef Nasser", department: "Orthopedics", date: "2026-11-19", dateLabel: "19 Nov 2026", time: "14:00", timeLabel: "02:00 PM", status: "Cancelled", group: "past" },
];

const filters = [
  { value: "upcoming", label: "Upcoming" },
  { value: "past", label: "Past" },
];

function MyAppointments() {
  const [activeFilter, setActiveFilter] = useState("upcoming");
  const [allAppointments, setAllAppointments] = useState(sampleAppointments);
  const [cancellationId, setCancellationId] = useState(null);
  const [feedback, setFeedback] = useState("");
  const cancelTriggerRef = useRef(null);
  const visitsHeadingRef = useRef(null);
  const appointments = allAppointments.filter(item => item.group === activeFilter);
  const cancellation = allAppointments.find(item => item.id === cancellationId);

  function openCancellation(appointment, trigger) {
    cancelTriggerRef.current = trigger;
    setCancellationId(appointment.id);
  }

  function closeCancellation() {
    setCancellationId(null);
    requestAnimationFrame(() => {
      if (cancelTriggerRef.current?.isConnected) cancelTriggerRef.current.focus();
      else visitsHeadingRef.current?.focus();
    });
  }

  function confirmCancellation() {
    if (!cancellation || cancellation.status !== "Confirmed") return;
    setAllAppointments(previous => previous.map(item => item.id === cancellation.id
      ? { ...item, status: "Cancelled", group: "past" }
      : item));
    setFeedback(`Sample appointment with ${cancellation.doctorName} cancelled. You can find it under Past. No real booking was changed.`);
    setCancellationId(null);
    requestAnimationFrame(() => visitsHeadingRef.current?.focus());
  }

  return (
    <section aria-labelledby="appointments-heading">
      <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
        <div>
          <h1 id="appointments-heading">My appointments</h1>
          <p className="mt-4 max-w-2xl text-lg text-muted">Keep track of your upcoming visits and past appointments.</p>
        </div>
        <Link to={ROUTES.DOCTORS} className="inline-flex min-h-12 shrink-0 items-center justify-center gap-3 rounded-control bg-primary-700 px-6 py-3 font-semibold text-white transition-colors hover:bg-primary-800 motion-reduce:transition-none">
          Find a doctor
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className="size-5">
            <path d="M5 12h14m-6-6 6 6-6 6" />
          </svg>
        </Link>
      </div>
      <p className="mt-6 text-sm text-muted">Sample appointments · Preview only · Changes reset when you leave or reload this page.</p>
      <div role="status" aria-atomic="true">
        {feedback ? <p className="mt-5 rounded-control border border-line bg-mint px-5 py-4 text-sm font-medium text-primary-800">{feedback}</p> : null}
      </div>

      <div role="group" aria-label="Filter appointments" className="mt-6 flex gap-4 border-b border-line sm:gap-8">
        {filters.map(filter => (
          <button key={filter.value} type="button" aria-pressed={activeFilter === filter.value} aria-controls="appointment-results" onClick={() => setActiveFilter(filter.value)} className={`inline-flex min-h-14 items-center gap-2 border-b-2 px-2 py-4 font-semibold transition-colors motion-reduce:transition-none ${activeFilter === filter.value ? "border-primary-700 text-primary-700" : "border-transparent text-muted hover:border-line hover:text-ink"}`}>
            {filter.label}
            <span>{allAppointments.filter(item => item.group === filter.value).length}</span>
          </button>
        ))}
      </div>

      <section id="appointment-results" aria-labelledby="visits-heading" className="mt-8 sm:mt-10">
        <h2 ref={visitsHeadingRef} tabIndex={-1} id="visits-heading" className="rounded-control">{activeFilter === "upcoming" ? "Upcoming visits" : "Past visits"}</h2>
        <p className="mt-2 text-sm text-muted">All times are shown in clinic local time.</p>
        <p role="status" className="sr-only">{appointments.length} {activeFilter} appointments</p>
        {appointments.length ? (
          <ul className="mt-6 space-y-5">
            {appointments.map(appointment => <li key={appointment.id}><AppointmentCard appointment={appointment} onCancel={openCancellation} /></li>)}
          </ul>
        ) : (
          <div className="mt-6 rounded-panel border border-line bg-surface px-6 py-12 text-center shadow-panel sm:py-16">
            <h3 className="text-xl font-semibold">{activeFilter === "upcoming" ? "No upcoming appointments" : "No past appointments"}</h3>
            <p className="mx-auto mt-3 max-w-md text-muted">{activeFilter === "upcoming" ? "When you book a visit, your appointment will appear here." : "Your completed and cancelled visits will appear here."}</p>
            <Link to={ROUTES.DOCTORS} className="mt-6 inline-flex min-h-11 items-center justify-center rounded-control border border-control-border px-5 py-2 font-semibold text-primary-800 hover:bg-primary-50">Find a doctor</Link>
          </div>
        )}
      </section>
      {cancellation ? <CancelAppointmentModal appointment={cancellation} onClose={closeCancellation} onConfirm={confirmCancellation} /> : null}
    </section>
  );
}

export default MyAppointments;
