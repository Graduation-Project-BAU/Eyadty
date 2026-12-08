import { useSelector } from 'react-redux'
import { Link, useParams } from 'react-router-dom'
import { useGetPrescriptionQuery } from '../../store/api/recordsApi'
import Page from '../../components/common/Page'
import QueryState from '../../components/common/QueryState'
import MedicationTable from '../../components/prescriptions/MedicationTable'
import { formatDateTime, isId } from '../../utility/clinic'
import { panelClass, secondaryClass } from '../../utility/styles'
function PrescriptionDetails() {
  const { id } = useParams()
  const role = useSelector((state) => state.auth.role)
  const query = useGetPrescriptionQuery(id, { skip: !isId(id) })
  if (!isId(id)) return <Page title="Prescription not found" />
  const prescription = query.currentData
  return (
    <Page
      title={`Prescription #${id}`}
      actions={
        <Link
          to={role === 'Doctor' ? '/doctor/patients' : '/my-prescriptions'}
          className={secondaryClass}
        >
          Back to records
        </Link>
      }
    >
      <QueryState query={query} />
      {prescription && !query.error ? (
        <section className={panelClass}>
          <h2 className="text-xl font-semibold">{prescription.doctorName}</h2>
          <p className="mt-2">
            {prescription.departmentName} · Visit #{prescription.visitId}
          </p>
          <p className="mt-3 text-sm text-muted">
            Issued {formatDateTime(prescription.issuedAt)}
          </p>
          {prescription.updatedAt ? (
            <p className="mt-2 text-sm text-muted">
              Updated {formatDateTime(prescription.updatedAt)}
            </p>
          ) : null}
          <div className="mt-6">
            <MedicationTable medications={prescription.items} />
          </div>
        </section>
      ) : null}
    </Page>
  )
}
export default PrescriptionDetails
