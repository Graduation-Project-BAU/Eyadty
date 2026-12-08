import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  useGetDoctorPatientQuery,
  useGetDoctorPatientVisitsQuery,
  useGetDoctorPatientPrescriptionsQuery,
} from '../../store/api/doctorWorkspaceApi'
import Page from '../../components/common/Page'
import QueryState from '../../components/common/QueryState'
import StatusBadge from '../../components/common/StatusBadge'
import VisitForm from '../../components/doctor/VisitForm'
import PrescriptionEditor from '../../components/doctor/PrescriptionEditor'
import { formatDateTime, isId } from '../../utility/clinic'
import { secondaryClass } from '../../utility/styles'
function DoctorVisit() {
  const { patientId, visitId } = useParams()
  const valid = isId(patientId) && isId(visitId)
  const patientQuery = useGetDoctorPatientQuery(patientId, { skip: !valid })
  const visitsQuery = useGetDoctorPatientVisitsQuery(patientId, {
    skip: !valid,
  })
  const prescriptionsQuery = useGetDoctorPatientPrescriptionsQuery(patientId, {
    skip: !valid,
  })
  const [feedback, setFeedback] = useState('')
  if (!valid) return <Page title="Visit not found" />
  if (!patientQuery.currentData || patientQuery.error)
    return (
      <Page title="Visit details">
        <QueryState query={patientQuery} />
      </Page>
    )
  if (!visitsQuery.currentData || visitsQuery.error)
    return (
      <Page title="Visit details">
        <QueryState query={visitsQuery} />
      </Page>
    )
  const visit = visitsQuery.currentData.find(
    (item) => item.id === Number(visitId),
  )
  if (!visit)
    return (
      <Page
        title={visitsQuery.isFetching ? 'Loading visit…' : 'Visit not found'}
      />
    )
  const prescription = prescriptionsQuery.currentData?.find(
    (item) => item.visitId === visit.id,
  )
  return (
    <Page
      title={`Visit #${visit.id}`}
      description={`${patientQuery.currentData.fullName} · ${formatDateTime(visit.startedAt)}`}
      actions={
        <Link to={`/doctor/patients/${patientId}`} className={secondaryClass}>
          Back to patient record
        </Link>
      }
    >
      <StatusBadge status={visit.completedAt ? 'Completed' : 'InProgress'} />
      {visit.updatedAt ? (
        <p className="mt-3 text-sm text-muted">
          Last corrected {formatDateTime(visit.updatedAt)}
        </p>
      ) : null}
      {feedback ? (
        <p role="status" className="mt-5 text-primary-800">
          {feedback}
        </p>
      ) : null}
      <div className="mt-6 space-y-6">
        <VisitForm
          key={`${visit.id}:${visit.completedAt}:${visit.updatedAt}`}
          visit={visit}
          onSaved={setFeedback}
        />
        <QueryState query={prescriptionsQuery} />
        {prescriptionsQuery.currentData && !prescriptionsQuery.error ? (
          <PrescriptionEditor
            key={prescription?.id ?? `new-${visit.id}`}
            visitId={visit.id}
            prescription={prescription}
            onSaved={setFeedback}
          />
        ) : null}
      </div>
    </Page>
  )
}
export default DoctorVisit
