import { messages, translate, t } from '../../i18n/index.js'
import { useTranslation } from 'react-i18next'
import { useEffect, useState } from 'react'
import {
  useCompleteVisitMutation,
  useUpdateVisitMutation,
} from '../../store/api/doctorWorkspaceApi'
import FormField from '../common/FormField'
import { getApiError } from '../../utility/apiError'
import { panelClass, buttonClass, secondaryClass } from '../../utility/styles'
function VisitForm({ visit, onSaved, onDirtyChange }) {
  useTranslation()
  const [sourceVisit, setSourceVisit] = useState(visit)
  const [dirty, setDirty] = useState(false)
  const [revision, setRevision] = useState(0)
  const [complete, completion] = useCompleteVisitMutation()
  const [update, correction] = useUpdateVisitMutation()
  const [validation, setValidation] = useState('')
  const pending = completion.isLoading || correction.isLoading
  const error = completion.error || correction.error
  const serverChanged = JSON.stringify(visit) !== JSON.stringify(sourceVisit)
  if (!dirty && !pending && serverChanged) setSourceVisit(visit)
  useEffect(() => { onDirtyChange?.(dirty || pending) }, [dirty, pending, onDirtyChange])
  useEffect(() => () => onDirtyChange?.(false), [onDirtyChange])
  function discard() {
    setSourceVisit(visit)
    setRevision(previous => previous + 1)
    setDirty(false)
    setValidation('')
    completion.reset()
    correction.reset()
  }
  async function submit(event) {
    event.preventDefault()
    if (pending || serverChanged) return
    const fields = new FormData(event.currentTarget)
    const details = Object.fromEntries(
      ['complaint', 'diagnosis', 'patientInstructions', 'privateNotes'].map(
        (name) => [name, String(fields.get(name) ?? '').trim()],
      ),
    )
    if (!details.complaint || !details.diagnosis) {
      setValidation(messages.complaintAndDiagnosisAreRequired)
      return
    }
    setValidation('')
    const result = await (sourceVisit.completedAt ? update : complete)({
      id: sourceVisit.id,
      ...details,
    })
    if (!result.error) {
      setDirty(false)
      onSaved(
        sourceVisit.completedAt ? messages.visitCorrectionsSaved : messages.visitCompleted,
      )
    }
  }
  return (
    <section className={panelClass}>
      <h2>
        {translate(sourceVisit.completedAt ? messages.correctCompletedVisit : messages.completeVisit)}
      </h2>
      <p className="mt-3 text-muted">{t('patientInstructionsAreVisibleToThePatientPrivate')}</p>
      {dirty && serverChanged ? <p role="alert" className="mt-4 text-danger">{t('thisVisitWasUpdatedWhileYouWereEditing')}</p> : null}
      <form key={`${revision}:${JSON.stringify(sourceVisit)}`} onSubmit={submit} onChange={() => setDirty(true)} className="mt-6 space-y-5">
        <fieldset disabled={pending} className="min-w-0 space-y-5">
          <legend className="sr-only">{t('clinicalVisitInformation')}</legend>
          <FormField
            as="textarea"
            rows={3}
            label={t('complaint')}
            name="complaint"
            required
            defaultValue={sourceVisit.complaint}
          />
          <FormField
            as="textarea"
            rows={3}
            label={t('diagnosis')}
            name="diagnosis"
            required
            defaultValue={sourceVisit.diagnosis}
          />
          <FormField
            as="textarea"
            rows={3}
            label={t('instructionsForThePatient')}
            name="patientInstructions"
            defaultValue={sourceVisit.patientInstructions}
          />
          <FormField
            as="textarea"
            rows={3}
            label={t('privateNotesDoctorOnly')}
            name="privateNotes"
            defaultValue={sourceVisit.privateNotes}
          />
        </fieldset>
        {validation || error ? (
          <p role="alert" className="text-danger">
            {translate(validation || getApiError(error))}
          </p>
        ) : null}
        {dirty ? <p role="status" className="text-sm text-muted">{t('youHaveUnsavedVisitChanges')}</p> : null}
        <div className="flex flex-wrap gap-3">
        <button disabled={pending || serverChanged} className={buttonClass}>
          {translate(pending
            ? messages.saving
            : sourceVisit.completedAt
              ? messages.saveVisitCorrections
              : messages.saveAndCompleteVisit)}
        </button>
        {dirty ? <button type="button" disabled={pending} onClick={discard} className={secondaryClass}>{translate(serverChanged ? messages.discardChangesAndLoadLatest : messages.discardChanges)}</button> : null}
        </div>
      </form>
    </section>
  )
}
export default VisitForm
