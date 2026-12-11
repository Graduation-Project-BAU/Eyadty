import { Link } from 'react-router-dom'
import StatusBadge from '../common/StatusBadge'
import { formatDateTime } from '../../utility/clinic'
import { panelClass, secondaryClass } from '../../utility/styles'
function VisitCard({ visit }) {
  return (
    <article id={`visit-${visit.id}`} tabIndex={-1} className={`${panelClass} scroll-mt-28`}>
      <div className="flex flex-wrap justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold">{visit.doctorName}</h2>
          <p className="mt-2 text-muted">
            {visit.specialty} · {visit.departmentName}
          </p>
          <p className="mt-3">{formatDateTime(visit.startedAt)}</p>
        </div>
        <StatusBadge status={visit.completedAt ? 'Completed' : 'InProgress'} />
      </div>
      <details className="mt-5 border-t border-line pt-5">
        <summary className="cursor-pointer py-2 font-semibold text-primary-800">
          Visit details
        </summary>
        <dl className="mt-4 space-y-4">
          <div>
            <dt className="font-semibold">Complaint</dt>
            <dd className="mt-2 whitespace-pre-wrap break-words">
              {visit.complaint || 'Not recorded yet.'}
            </dd>
          </div>
          <div>
            <dt className="font-semibold">Diagnosis</dt>
            <dd className="mt-2 whitespace-pre-wrap break-words">
              {visit.diagnosis || 'Not recorded yet.'}
            </dd>
          </div>
          <div>
            <dt className="font-semibold">Instructions for you</dt>
            <dd className="mt-2 whitespace-pre-wrap break-words">
              {visit.patientInstructions || 'No instructions recorded.'}
            </dd>
          </div>
        </dl>
        {visit.completedAt ? (
          <p className="mt-4 text-sm text-muted">
            Completed {formatDateTime(visit.completedAt)}
          </p>
        ) : null}
        {visit.updatedAt ? (
          <p className="mt-2 text-sm text-muted">
            Last corrected {formatDateTime(visit.updatedAt)}
          </p>
        ) : null}
        <Link
          className={`${secondaryClass} mt-5`}
          to={`/my-prescriptions?visitId=${visit.id}`}
        >
          View prescriptions for this visit
        </Link>
      </details>
    </article>
  )
}
export default VisitCard
