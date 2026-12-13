import { t, translate, messages } from '../../i18n/index.js'
import { useTranslation } from 'react-i18next'
import { useCallback, useState } from 'react'
import { useSelector } from 'react-redux'
import { Link, useBeforeUnload, useBlocker, useParams } from 'react-router-dom'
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
import ConfirmDialog from '../../components/common/ConfirmDialog'
import { formatDateTime, isId } from '../../utility/clinic'
import { secondaryClass } from '../../utility/styles'
function DoctorVisitContent({ onVisitDirtyChange, onPrescriptionDirtyChange }) {
  useTranslation()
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
  if (!valid) return <Page title={t('visitNotFound')} />
  if (!patientQuery.currentData || patientQuery.error)
    return (
      <Page title={t('visitDetails')}>
        <QueryState query={patientQuery} />
      </Page>
    )
  if (!visitsQuery.currentData || visitsQuery.error)
    return (
      <Page title={t('visitDetails')}>
        <QueryState query={visitsQuery} />
      </Page>
    )
  const visit = visitsQuery.currentData.find(
    (item) => item.id === Number(visitId),
  )
  if (!visit)
    return (
      <Page
        title={translate(visitsQuery.isFetching ? messages.loadingVisit : messages.visitNotFound)}
      />
    )
  const prescription = prescriptionsQuery.currentData?.find(
    (item) => item.visitId === visit.id,
  )
  return (
    <Page
      title={t('visit3', { value0: translate(visit.id) })}
      description={translate(`${patientQuery.currentData.fullName} · ${formatDateTime(visit.startedAt)}`)}
      actions={
        <Link to={`/doctor/patients/${patientId}`} className={secondaryClass}>{t('backToPatientRecord')}</Link>
      }
    >
      <StatusBadge status={visit.completedAt ? messages.completed : messages.inprogress} />
      {visit.updatedAt ? (
        <p className="mt-3 text-sm text-muted">{t('lastCorrected')}{translate(formatDateTime(visit.updatedAt))}
        </p>
      ) : null}
      {feedback ? (
        <p role="status" className="mt-5 text-primary-800">
          {translate(feedback)}
        </p>
      ) : null}
      <div className="mt-6 space-y-6">
        <VisitForm
          key={`visit-${visit.id}`}
          visit={visit}
          onSaved={setFeedback}
          onDirtyChange={onVisitDirtyChange}
        />
        <QueryState query={prescriptionsQuery} />
        {prescriptionsQuery.currentData && !prescriptionsQuery.error ? (
          <PrescriptionEditor
            key={`prescription-${visit.id}`}
            visitId={visit.id}
            prescription={prescription}
            onSaved={setFeedback}
            onDirtyChange={onPrescriptionDirtyChange}
          />
        ) : null}
      </div>
    </Page>
  )
}

function VisitWorkspace() {
  useTranslation()
  const [visitDirty, setVisitDirty] = useState(false)
  const [prescriptionDirty, setPrescriptionDirty] = useState(false)
  const authenticated = useSelector(state => Boolean(state.auth.token))
  const dirty = authenticated && (visitDirty || prescriptionDirty)
  const blocker = useBlocker(({ currentLocation, nextLocation }) => dirty && currentLocation.pathname !== nextLocation.pathname)
  useBeforeUnload(useCallback(event => {
    if (!dirty) return
    event.preventDefault()
    event.returnValue = ''
  }, [dirty]))
  return <>
    <DoctorVisitContent onVisitDirtyChange={setVisitDirty} onPrescriptionDirtyChange={setPrescriptionDirty} />
    {blocker.state === 'blocked' ? <ConfirmDialog title={t('leaveWithoutSaving')} confirmLabel={t('leavePage')} onConfirm={() => blocker.proceed()} onClose={() => blocker.reset()}>
      <p>{t('yourVisitOrPrescriptionHasChangesThatHave')}</p>
    </ConfirmDialog> : null}
  </>
}

function DoctorVisit() {
  useTranslation()
  const { patientId, visitId } = useParams()
  return <VisitWorkspace key={`${patientId}:${visitId}`} />
}
export default DoctorVisit
