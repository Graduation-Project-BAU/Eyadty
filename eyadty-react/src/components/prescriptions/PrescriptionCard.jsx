import { Link } from "react-router-dom";
import { ROUTES } from "../../utility/constants";

function PrescriptionCard({ prescription, visit }) {
  return (
    <article aria-labelledby={`prescription-${prescription.id}-heading`} className="rounded-panel border border-line bg-surface p-6 shadow-panel sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-4">
          <span aria-hidden="true" className="flex size-14 shrink-0 items-center justify-center rounded-full bg-mint text-xl font-semibold text-primary-800 sm:size-16 sm:text-2xl">{visit.initials}</span>
          <div className="min-w-0">
            <h2 id={`prescription-${prescription.id}-heading`} className="text-xl font-semibold break-words sm:text-2xl">{visit.doctorName}</h2>
            <p className="mt-1 text-sm text-muted">{visit.specialty} · {visit.department}</p>
          </div>
        </div>
        <p className="text-sm font-medium text-muted">{prescription.id}</p>
      </div>
      <div className="mt-5 flex flex-col items-start justify-between gap-4 border-t border-line pt-5 sm:flex-row sm:items-center">
        <dl className="flex flex-wrap gap-x-8 gap-y-3 text-sm">
          <div><dt className="text-muted">Issued on</dt><dd className="mt-1 font-medium"><time dateTime={visit.date}>{visit.dateLabel}</time></dd></div>
          <div><dt className="text-muted">Medications</dt><dd className="mt-1 font-medium">{prescription.medications.length} {prescription.medications.length === 1 ? "medication" : "medications"}</dd></div>
        </dl>
        <Link to={`${ROUTES.MY_PRESCRIPTIONS}/${prescription.id}`} aria-label={`View prescription ${prescription.id} from ${visit.doctorName}`} className="inline-flex min-h-11 w-full shrink-0 items-center justify-center rounded-control border border-primary-700 px-5 py-2 text-sm font-semibold text-primary-800 transition-colors hover:bg-primary-50 motion-reduce:transition-none sm:w-auto">View prescription</Link>
      </div>
    </article>
  );
}

export default PrescriptionCard;
