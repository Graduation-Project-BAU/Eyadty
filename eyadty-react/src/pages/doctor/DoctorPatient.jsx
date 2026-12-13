import { t, translate, messages } from '../../i18n/index.js'
import { useTranslation } from 'react-i18next'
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
import MedicationTable from '../../components/prescriptions/MedicationTable'
import RecordTabs from '../../components/common/RecordTabs'
import Pagination from '../../components/common/Pagination'
import { formatDateTime, formatDate, initials, isId } from '../../utility/clinic'
import { panelClass, secondaryClass, inputClass } from '../../utility/styles'
function DoctorPatientContent({ patientId }) {
  useTranslation()
  const options = { skip: !isId(patientId) }
  const patientQuery = useGetDoctorPatientQuery(patientId, options)
  const visitsQuery = useGetDoctorPatientVisitsQuery(patientId, options)
  const prescriptionsQuery = useGetDoctorPatientPrescriptionsQuery(
    patientId,
    options,
  )
  const [tab, setTab] = useState('visits')
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [page, setPage] = useState(1)
  const term = search.trim().toLowerCase()
  const visits = (visitsQuery.currentData ?? []).filter(visit =>
    (!status || Boolean(visit.completedAt) === (status === 'completed')) &&
    `${visit.id} ${visit.departmentName} ${visit.complaint ?? ''} ${visit.diagnosis ?? ''}`.toLowerCase().includes(term),
  ).sort((a, b) => new Date(b.startedAt) - new Date(a.startedAt))
  const prescriptions = (prescriptionsQuery.currentData ?? []).filter(prescription =>
    `${prescription.id} ${prescription.visitId} ${prescription.departmentName} ${prescription.items.map(item => item.medicationName).join(' ')}`.toLowerCase().includes(term),
  ).sort((a, b) => new Date(b.issuedAt) - new Date(a.issuedAt))
  const pageSize = 5
  const totalCount = tab === 'visits' ? visits.length : prescriptions.length
  const currentPage = Math.min(page, Math.max(1, Math.ceil(totalCount / pageSize)))
  if (!isId(patientId)) return <Page title={t('patientNotFound')} />
  const patient = patientQuery.currentData
  if (!patient || patientQuery.error)
    return (
      <Page title={t('patientRecord')}>
        <QueryState query={patientQuery} />
      </Page>
    )
  return (
    <Page
      title={patient.fullName}
      description={t('patientDetailsVisitHistoryAndPrescriptionsUnderYour')}
      actions={
        <Link to="/doctor/patients" className={secondaryClass}>{t('allPatients')}</Link>
      }
    >
      <section className={`${panelClass} mb-6`}>
        <div className="flex items-center gap-3"><span aria-hidden="true" className="clinic-avatar">{translate(initials(patient.fullName))}</span><div><h2 className="text-xl">{t('patientDetails')}</h2><p className="mt-1 text-xs text-muted">{t('patient2')}{translate(patient.id)}</p></div></div>
        <dl className="mt-5 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{[
          [messages.email, patient.email || messages.notProvided], [messages.phone, patient.phoneNumber || messages.notProvided], [messages.dateOfBirth, formatDate(patient.dateOfBirth)],
        ].map(([label, value]) => <div key={label} className="min-w-0"><dt className="text-sm text-muted">{translate(label)}</dt><dd className="mt-1 break-words font-medium">{translate(value)}</dd></div>)}</dl>
      </section>
      <RecordTabs id="patient-records" label={t('patientRecords')} value={tab} onChange={value => { setTab(value); setSearch(''); setStatus(''); setPage(1) }} items={[{ value: 'visits', label: messages.visitHistory, count: visitsQuery.error ? null : visitsQuery.currentData?.length }, { value: 'prescriptions', label: messages.prescriptions, count: prescriptionsQuery.error ? null : prescriptionsQuery.currentData?.length }]} />
      <div className="mb-5 flex flex-wrap items-end gap-4"><label className="min-w-0 flex-1"><span className="mb-2 block text-sm font-semibold">{translate(tab === 'visits' ? messages.searchVisitHistory : messages.searchPrescriptions)}</span><input type="search" value={search} onChange={event => { setSearch(event.target.value); setPage(1) }} className={inputClass} placeholder={translate(tab === 'visits' ? messages.visitNumberDiagnosisOrComplaint : messages.medicationPrescriptionOrVisitNumber)} /></label>{tab === 'visits' ? <label><span className="mb-2 block text-sm font-semibold">{t('visitStatus')}</span><select value={status} onChange={event => { setStatus(event.target.value); setPage(1) }} className={inputClass}><option value="">{t('allVisits')}</option><option value="progress">{t('inProgress')}</option><option value="completed">{t('completed')}</option></select></label> : null}{search || status ? <button type="button" className={secondaryClass} onClick={() => { setSearch(''); setStatus(''); setPage(1) }}>{t('clearFilters')}</button> : null}</div>
      <section role="tabpanel" id="patient-records-visits-panel" aria-labelledby="patient-records-visits-tab" hidden={tab !== 'visits'} tabIndex={0}>
      <QueryState
        query={visitsQuery}
        empty={!visits.length}
        emptyMessage={translate(search || status ? messages.noVisitsMatchTheseFilters : messages.noVisitsRecordedForThisPatientUnderYour)}
      />
      <div className="mt-5 space-y-5">
        {!visitsQuery.error &&
          visits.slice((currentPage - 1) * pageSize, currentPage * pageSize).map((visit) => (
            <article key={visit.id} className={panelClass}>
              <div className="flex flex-wrap justify-between gap-4">
                <h3 className="text-xl font-semibold">{t('visit2')}{translate(visit.id)}</h3>
                <StatusBadge
                  status={visit.completedAt ? messages.completed : messages.inprogress}
                />
              </div>
              <p className="mt-3">
                {translate(formatDateTime(visit.startedAt))} · {translate(visit.departmentName)}
              </p>
              <p className="mt-3 whitespace-pre-wrap break-words">
                {translate(visit.diagnosis || messages.diagnosisNotRecordedYet)}
              </p>
              <Link
                to={`/doctor/patients/${patientId}/visits/${visit.id}`}
                className={`${secondaryClass} mt-5`}
              >{t('openVisit')}{translate(visit.id)}
              </Link>
            </article>
          ))}
      </div>
      </section>
      <section role="tabpanel" id="patient-records-prescriptions-panel" aria-labelledby="patient-records-prescriptions-tab" hidden={tab !== 'prescriptions'} tabIndex={0}>
      <QueryState
        query={prescriptionsQuery}
        empty={!prescriptions.length}
        emptyMessage={translate(search ? messages.noPrescriptionsMatchYourSearch : messages.noPrescriptionsRecordedUnderYourCare)}
      />
      <div className="mt-5 space-y-5">
        {!prescriptionsQuery.error &&
          prescriptions.slice((currentPage - 1) * pageSize, currentPage * pageSize).map((prescription) => (
            <article key={prescription.id} className={panelClass}>
              <h3 className="text-xl font-semibold">{t('prescription')}{translate(prescription.id)} {t('visit')}{translate(prescription.visitId)}
              </h3>
              <p className="my-4 text-sm text-muted">{t('issued')}{translate(formatDateTime(prescription.issuedAt))}
                {translate(prescription.updatedAt
                  ? t('updated2', { value0: translate(formatDateTime(prescription.updatedAt)) })
                  : '')}
              </p>
              <MedicationTable medications={prescription.items} />
              <Link
                to={`/doctor/prescriptions/${prescription.id}`}
                state={{ from: `/doctor/patients/${patientId}` }}
                className={`${secondaryClass} mt-5`}
              >{t('viewPrescription')}{translate(prescription.id)}
              </Link>
            </article>
          ))}
      </div>
      </section>
      {!(tab === 'visits' ? visitsQuery.error : prescriptionsQuery.error) && totalCount > pageSize ? <Pagination page={currentPage} pageSize={pageSize} totalCount={totalCount} onChange={setPage} disabled={tab === 'visits' ? visitsQuery.isFetching : prescriptionsQuery.isFetching} /> : null}
    </Page>
  )
}
function DoctorPatient() {
  useTranslation()
  const { patientId } = useParams()
  return <DoctorPatientContent key={patientId} patientId={patientId} />
}
export default DoctorPatient
