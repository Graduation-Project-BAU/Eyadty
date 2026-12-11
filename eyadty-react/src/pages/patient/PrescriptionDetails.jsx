import { useState } from 'react'
import { useSelector } from 'react-redux'
import { Link, useLocation, useParams } from 'react-router-dom'
import { useGetPrescriptionQuery } from '../../store/api/recordsApi'
import Page from '../../components/common/Page'
import QueryState from '../../components/common/QueryState'
import MedicationTable from '../../components/prescriptions/MedicationTable'
import { formatDateTime, isId } from '../../utility/clinic'
import { panelClass, secondaryClass } from '../../utility/styles'
import { printPrescription } from '../../utility/printPrescription'
function PrescriptionDetails() {
  const { id } = useParams()
  const role = useSelector((state) => state.auth.role)
  const location = useLocation()
  const from = typeof location.state?.from === 'string' ? location.state.from : ''
  const backTarget = role === 'Doctor' ? (/^\/doctor\/patients\/[1-9]\d*$/.test(from) ? from : '/doctor/patients') : '/my-prescriptions'
  const query = useGetPrescriptionQuery(id, { skip: !isId(id) })
  const [printing, setPrinting] = useState(false)
  const [printError, setPrintError] = useState('')
  async function print() {
    if (printing || !query.currentData || query.error) return
    setPrinting(true)
    setPrintError('')
    try {
      await printPrescription(query.currentData)
    } catch {
      setPrintError('We couldn’t open the print dialog. Please try again.')
    } finally {
      setPrinting(false)
    }
  }
  if (!isId(id)) return <Page title="Prescription not found" />
  const prescription = query.currentData
  return (
    <Page
      title={`Prescription #${id}`}
      actions={
        <div className="flex flex-wrap gap-3">
        {query.currentData && !query.error ? <button type="button" onClick={print} disabled={printing || query.isFetching} className={secondaryClass}>{printing ? 'Preparing…' : 'Print / Save PDF'}</button> : null}
        <Link
          to={backTarget}
          className={secondaryClass}
        >
          {backTarget.startsWith('/doctor/patients/') ? 'Back to patient record' : 'Back to records'}
        </Link>
        </div>
      }
    >
      <QueryState query={query} />
      {printError ? <p role="alert" className="mb-5 text-danger">{printError}</p> : null}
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
