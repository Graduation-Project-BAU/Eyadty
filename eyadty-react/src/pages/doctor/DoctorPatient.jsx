import { Link, useParams } from 'react-router-dom'
import {
  useGetDoctorPatientQuery,
  useGetDoctorPatientVisitsQuery,
  useGetDoctorPatientPrescriptionsQuery,
} from '../../store/api/doctorWorkspaceApi'
import Page from '../../components/common/Page'
import QueryState from '../../components/common/QueryState'
import StatusBadge from '../../components/common/StatusBadge'
import MedicationTable from '../../components/prescriptions/MedicationTable'
import { formatDateTime, isId } from '../../utility/clinic'
import { panelClass, secondaryClass } from '../../utility/styles'
function DoctorPatient() {
  const { patientId } = useParams()
  const options = { skip: !isId(patientId) }
  const patientQuery = useGetDoctorPatientQuery(patientId, options)
  const visitsQuery = useGetDoctorPatientVisitsQuery(patientId, options)
  const prescriptionsQuery = useGetDoctorPatientPrescriptionsQuery(
    patientId,
    options,
  )
  if (!isId(patientId)) return <Page title="Patient not found" />
  const patient = patientQuery.currentData
  if (!patient || patientQuery.error)
    return (
      <Page title="Patient record">
        <QueryState query={patientQuery} />
      </Page>
    )
  return (
    <Page
      title={patient.fullName}
      description="Only visits and prescriptions authorized for your doctor account are shown."
      actions={
        <Link to="/doctor/patients" className={secondaryClass}>
          All patients
        </Link>
      }
    >
      <section className={`${panelClass} mb-6`}>
        <h2>Patient details</h2>
        <p className="mt-4">Email: {patient.email || 'Not provided'}</p>
        <p className="mt-2">Phone: {patient.phoneNumber || 'Not provided'}</p>
        <p className="mt-2">Date of birth: {patient.dateOfBirth}</p>
      </section>
      <h2>Visits</h2>
      <QueryState
        query={visitsQuery}
        empty={!visitsQuery.currentData?.length}
        emptyMessage="No visits recorded for this patient under your care."
      />
      <div className="mt-5 space-y-5">
        {!visitsQuery.error &&
          visitsQuery.currentData?.map((visit) => (
            <article key={visit.id} className={panelClass}>
              <div className="flex flex-wrap justify-between gap-4">
                <h3 className="text-xl font-semibold">Visit #{visit.id}</h3>
                <StatusBadge
                  status={visit.completedAt ? 'Completed' : 'InProgress'}
                />
              </div>
              <p className="mt-3">
                {formatDateTime(visit.startedAt)} · {visit.departmentName}
              </p>
              <p className="mt-3 whitespace-pre-wrap break-words">
                {visit.diagnosis || 'Diagnosis not recorded yet.'}
              </p>
              <Link
                to={`/doctor/patients/${patientId}/visits/${visit.id}`}
                className={`${secondaryClass} mt-5`}
              >
                Open visit #{visit.id}
              </Link>
            </article>
          ))}
      </div>
      <h2 className="mt-10">Prescriptions</h2>
      <QueryState
        query={prescriptionsQuery}
        empty={!prescriptionsQuery.currentData?.length}
        emptyMessage="No prescriptions recorded under your care."
      />
      <div className="mt-5 space-y-5">
        {!prescriptionsQuery.error &&
          prescriptionsQuery.currentData?.map((prescription) => (
            <article key={prescription.id} className={panelClass}>
              <h3 className="text-xl font-semibold">
                Prescription #{prescription.id} · Visit #{prescription.visitId}
              </h3>
              <p className="my-4 text-sm text-muted">
                Issued {formatDateTime(prescription.issuedAt)}
                {prescription.updatedAt
                  ? ` · Updated ${formatDateTime(prescription.updatedAt)}`
                  : ''}
              </p>
              <MedicationTable medications={prescription.items} />
              <Link
                to={`/doctor/prescriptions/${prescription.id}`}
                className={`${secondaryClass} mt-5`}
              >
                View prescription #{prescription.id}
              </Link>
            </article>
          ))}
      </div>
    </Page>
  )
}
export default DoctorPatient
