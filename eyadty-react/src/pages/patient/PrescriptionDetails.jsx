import { messages, t, translate } from '../../i18n/index.js'
import { useTranslation } from 'react-i18next'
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
  useTranslation()
  const { id } = useParams()
  const role = useSelector((state) => state.auth.role)
  const location = useLocation()
  const from = typeof location.state?.from === 'string' ? location.state.from : ''
  const backTarget = role === "Doctor" ? (/^\/doctor\/patients\/[1-9]\d*$/.test(from) ? from : '/doctor/patients') : '/my-prescriptions'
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
      setPrintError(messages.weCouldntOpenThePrintDialogPleaseTry)
    } finally {
      setPrinting(false)
    }
  }
  if (!isId(id)) return <Page title={t('prescriptionNotFound')} />
  const prescription = query.currentData
  return (
    <Page
      title={t('prescription2', { value0: translate(id) })}
      actions={
        <div className="flex flex-wrap gap-3">
        {query.currentData && !query.error ? <button type="button" onClick={print} disabled={printing || query.isFetching} className={secondaryClass}>{translate(printing ? messages.preparing : messages.printSavePdf)}</button> : null}
        <Link
          to={backTarget}
          className={secondaryClass}
        >
          {translate(backTarget.startsWith('/doctor/patients/') ? messages.backToPatientRecord : messages.backToRecords)}
        </Link>
        </div>
      }
    >
      <QueryState query={query} />
      {printError ? <p role="alert" className="mb-5 text-danger">{translate(printError)}</p> : null}
      {prescription && !query.error ? (
        <section className={panelClass}>
          <h2 className="text-xl font-semibold">{translate(prescription.doctorName)}</h2>
          <p className="mt-2">
            {translate(prescription.departmentName)} {t('visit')}{translate(prescription.visitId)}
          </p>
          <p className="mt-3 text-sm text-muted">{t('issued')}{translate(formatDateTime(prescription.issuedAt))}
          </p>
          {prescription.updatedAt ? (
            <p className="mt-2 text-sm text-muted">{t('updated')}{translate(formatDateTime(prescription.updatedAt))}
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
