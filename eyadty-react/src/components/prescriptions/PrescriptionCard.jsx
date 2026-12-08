import { Link } from 'react-router-dom'
import { formatDateTime } from '../../utility/clinic'
import { panelClass, secondaryClass } from '../../utility/styles'
function PrescriptionCard({ prescription }) {
  return (
    <article className={panelClass}>
      <h2 className="text-xl font-semibold">Prescription #{prescription.id}</h2>
      <p className="mt-3">
        {prescription.doctorName} · {prescription.departmentName}
      </p>
      <p className="mt-2 text-sm text-muted">
        Issued {formatDateTime(prescription.issuedAt)} ·{' '}
        {prescription.items.length} medication(s)
      </p>
      {prescription.updatedAt ? (
        <p className="mt-2 text-sm text-muted">
          Updated {formatDateTime(prescription.updatedAt)}
        </p>
      ) : null}
      <Link
        className={`${secondaryClass} mt-5`}
        to={`/my-prescriptions/${prescription.id}`}
      >
        View prescription #{prescription.id}
      </Link>
    </article>
  )
}
export default PrescriptionCard
