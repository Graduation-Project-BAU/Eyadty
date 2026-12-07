import { useState } from "react";
import { Link } from "react-router-dom";
import { ROUTES } from "../../utility/constants";

function VisitCard({ visit, initiallyExpanded = false }) {
  const [isExpanded, setIsExpanded] = useState(initiallyExpanded);
  const detailsId = `visit-${visit.id}-details`;

  return (
    <article aria-labelledby={`visit-${visit.id}-heading`} className="rounded-panel border border-line bg-surface p-6 shadow-panel sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-4">
          <span aria-hidden="true" className="flex size-14 shrink-0 items-center justify-center rounded-full bg-mint text-xl font-semibold text-primary-800 sm:size-16 sm:text-2xl">{visit.initials}</span>
          <div className="min-w-0">
            <h2 id={`visit-${visit.id}-heading`} className="text-lg font-semibold break-words sm:text-2xl">{visit.doctorName}</h2>
            <p className="mt-1 text-sm text-muted">{visit.specialty} · {visit.department}</p>
          </div>
        </div>
        <span className="inline-flex items-center gap-2 rounded-control bg-primary-50 px-3 py-1 text-sm font-semibold text-primary-800">
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className="size-4"><path d="m5 12 4 4L19 6" /></svg>
          Completed
        </span>
      </div>

      <div className="mt-4 flex flex-col items-start justify-between gap-2 sm:flex-row sm:items-center">
        <dl className="flex flex-wrap items-center gap-x-6 gap-y-3 text-sm">
          <div className="flex items-center gap-2">
            <dt><span className="sr-only">Visit date</span><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className="size-5 text-primary-800"><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M7 3v4m10-4v4M3 11h18" /></svg></dt>
            <dd><time dateTime={visit.date}>{visit.dateLabel}</time></dd>
          </div>
          <div className="flex items-center gap-2">
            <dt><span className="sr-only">Visit time</span><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className="size-5 text-primary-800"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l4 2" /></svg></dt>
            <dd><time dateTime={visit.time}>{visit.timeLabel}</time></dd>
          </div>
        </dl>
        <button type="button" aria-expanded={isExpanded} aria-controls={detailsId} aria-label={`${isExpanded ? "Hide" : "View"} visit details with ${visit.doctorName} on ${visit.dateLabel}`} onClick={() => setIsExpanded(previous => !previous)} className="inline-flex min-h-11 shrink-0 items-center gap-3 rounded-control px-2 py-2 text-sm font-semibold text-primary-800 transition-colors hover:bg-primary-50 motion-reduce:transition-none">
          {isExpanded ? "Hide visit details" : "View visit details"}
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={`size-5 ${isExpanded ? "rotate-180" : ""}`}><path d="m6 9 6 6 6-6" /></svg>
        </button>
      </div>

      <div id={detailsId} hidden={!isExpanded} className="mt-3 border-t border-line pt-5">
        <dl className="grid gap-5 sm:grid-cols-2">
          <div>
            <dt className="text-sm font-semibold text-muted">Reason for visit</dt>
            <dd className="mt-2 break-words">{visit.reason}</dd>
          </div>
          <div className="sm:border-l sm:border-line sm:pl-6">
            <dt className="text-sm font-semibold text-muted">Diagnosis</dt>
            <dd className="mt-2 break-words">{visit.diagnosis}</dd>
          </div>
        </dl>
        <div className="mt-5 border-t border-line pt-5">
          <h3 className="text-sm font-semibold text-muted">Doctor notes</h3>
          <p className="mt-2 leading-relaxed break-words">{visit.notes}</p>
        </div>
        <div className="mt-5 flex flex-col items-start justify-between gap-4 border-t border-line pt-5 lg:flex-row lg:items-center">
          <div>
            <h3 className="font-semibold">Prescription</h3>
            <p id={`visit-${visit.id}-prescription-help`} className="mt-1 text-sm text-muted">{visit.prescriptionId ? `View the sample medication details for ${visit.prescriptionId}.` : "No prescription was issued for this visit."}</p>
          </div>
          {visit.prescriptionId ? (
            <Link to={`${ROUTES.MY_PRESCRIPTIONS}/${visit.prescriptionId}`} aria-describedby={`visit-${visit.id}-prescription-help`} className="inline-flex min-h-11 w-full shrink-0 items-center justify-center rounded-control border border-primary-700 px-4 py-2 text-sm font-semibold text-primary-800 transition-colors hover:bg-primary-50 motion-reduce:transition-none lg:w-auto">View prescription</Link>
          ) : null}
        </div>
      </div>
    </article>
  );
}

export default VisitCard;
