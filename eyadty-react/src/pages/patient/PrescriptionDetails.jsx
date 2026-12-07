import { Link, useParams } from "react-router-dom";
import MedicationTable from "../../components/prescriptions/MedicationTable";
import { samplePrescriptions } from "../../data/samplePrescriptions";
import { sampleVisits } from "../../data/sampleVisits";
import { ROUTES } from "../../utility/constants";

function PrescriptionDetails() {
  const { id } = useParams();
  const prescription = samplePrescriptions.find(item => item.id === id);
  const visit = sampleVisits.find(item => item.id === prescription?.visitId);

  if (!prescription || !visit) {
    return (
      <section aria-labelledby="prescription-not-found-heading">
        <h1 id="prescription-not-found-heading">Prescription not found</h1>
        <p className="mt-4 text-muted">This prescription could not be found in the sample records.</p>
        <Link to={ROUTES.MY_PRESCRIPTIONS} className="mt-6 inline-flex min-h-11 items-center rounded-control font-semibold text-primary-800 underline underline-offset-4">Back to prescriptions</Link>
      </section>
    );
  }

  return (
    <section aria-labelledby="prescription-details-heading">
      <Link to={ROUTES.MY_PRESCRIPTIONS} className="mb-6 inline-flex min-h-11 items-center gap-2 rounded-control font-semibold text-primary-800 underline-offset-4 hover:underline">
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className="size-5"><path d="m12 5-7 7 7 7M5 12h14" /></svg>
        Back to prescriptions
      </Link>
      <h1 id="prescription-details-heading">Prescription details</h1>
      <p className="mt-4 text-lg text-muted">Review the medication details recorded for your visit.</p>
      <p className="mt-3 text-sm text-muted">Sample prescription · Fictional medication details</p>

      <div className="mt-6 rounded-panel border border-line bg-surface p-6 shadow-panel sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex min-w-0 items-center gap-4">
            <span aria-hidden="true" className="flex size-16 shrink-0 items-center justify-center rounded-full bg-mint text-2xl font-semibold text-primary-800">{visit.initials}</span>
            <div className="min-w-0"><h2 className="text-xl font-semibold break-words sm:text-2xl">{visit.doctorName}</h2><p className="mt-1 text-muted">{visit.specialty} · {visit.department}</p></div>
          </div>
          <p className="text-sm font-semibold">{prescription.id}</p>
        </div>
        <div className="mt-5 flex flex-col items-start justify-between gap-5 border-t border-line pt-5 sm:flex-row sm:items-center">
          <dl className="flex flex-wrap gap-x-10 gap-y-4">
            <div><dt className="text-sm text-muted">Issued on</dt><dd className="mt-1 font-semibold"><time dateTime={visit.date}>{visit.dateLabel}</time></dd></div>
            <div><dt className="text-sm text-muted">Related visit</dt><dd className="mt-1 font-semibold">{visit.reason}</dd></div>
          </dl>
          <Link to={`${ROUTES.MY_VISITS}?visit=${visit.id}`} className="inline-flex min-h-11 w-full shrink-0 items-center justify-center rounded-control border border-primary-700 px-5 py-2 font-semibold text-primary-800 hover:bg-primary-50 sm:w-auto">View related visit</Link>
        </div>
      </div>

      <section aria-labelledby="prescription-medications-heading" className="mt-6 rounded-panel border border-line bg-surface p-6 shadow-panel sm:p-8">
        <h2 id="prescription-medications-heading">Medications</h2>
        <p className="mt-2 text-sm text-muted">{prescription.medications.length} {prescription.medications.length === 1 ? "medication" : "medications"}</p>
        <MedicationTable medications={prescription.medications} />
      </section>
      <section aria-labelledby="prescription-instructions-heading" className="mt-6 rounded-panel border border-line bg-surface p-6 shadow-panel sm:p-8">
        <h2 id="prescription-instructions-heading">Doctor instructions</h2>
        <p className="mt-3 leading-relaxed text-muted">{prescription.instructions}</p>
      </section>
      <p className="mt-5 text-sm text-muted">Preview only. These records do not represent a real prescription.</p>
    </section>
  );
}

export default PrescriptionDetails;
