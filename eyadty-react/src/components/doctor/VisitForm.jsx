import { useEffect, useState } from 'react'
import {
  useCompleteVisitMutation,
  useUpdateVisitMutation,
} from '../../store/api/doctorWorkspaceApi'
import FormField from '../common/FormField'
import { getApiError } from '../../utility/apiError'
import { panelClass, buttonClass, secondaryClass } from '../../utility/styles'
function VisitForm({ visit, onSaved, onDirtyChange }) {
  const [sourceVisit, setSourceVisit] = useState(visit)
  const [dirty, setDirty] = useState(false)
  const [revision, setRevision] = useState(0)
  const [complete, completion] = useCompleteVisitMutation()
  const [update, correction] = useUpdateVisitMutation()
  const [validation, setValidation] = useState('')
  const pending = completion.isLoading || correction.isLoading
  const error = completion.error || correction.error
  const serverChanged = JSON.stringify(visit) !== JSON.stringify(sourceVisit)
  useEffect(() => {
    if (!dirty && !pending && serverChanged) setSourceVisit(visit)
  }, [dirty, pending, serverChanged, visit])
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
      setValidation('Complaint and diagnosis are required.')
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
        sourceVisit.completedAt ? 'Visit corrections saved.' : 'Visit completed.',
      )
    }
  }
  return (
    <section className={panelClass}>
      <h2>
        {sourceVisit.completedAt ? 'Correct completed visit' : 'Complete visit'}
      </h2>
      <p className="mt-3 text-muted">
        Patient instructions are visible to the patient. Private notes are
        available only through authorized doctor access.
      </p>
      {dirty && serverChanged ? <p role="alert" className="mt-4 text-danger">This visit was updated while you were editing. Load the latest version before saving.</p> : null}
      <form key={`${revision}:${JSON.stringify(sourceVisit)}`} onSubmit={submit} onChange={() => setDirty(true)} className="mt-6 space-y-5">
        <fieldset disabled={pending} className="min-w-0 space-y-5">
          <legend className="sr-only">Clinical visit information</legend>
          <FormField
            as="textarea"
            rows={3}
            label="Complaint"
            name="complaint"
            required
            defaultValue={sourceVisit.complaint}
          />
          <FormField
            as="textarea"
            rows={3}
            label="Diagnosis"
            name="diagnosis"
            required
            defaultValue={sourceVisit.diagnosis}
          />
          <FormField
            as="textarea"
            rows={3}
            label="Instructions for the patient"
            name="patientInstructions"
            defaultValue={sourceVisit.patientInstructions}
          />
          <FormField
            as="textarea"
            rows={3}
            label="Private notes (doctor only)"
            name="privateNotes"
            defaultValue={sourceVisit.privateNotes}
          />
        </fieldset>
        {validation || error ? (
          <p role="alert" className="text-danger">
            {validation || getApiError(error)}
          </p>
        ) : null}
        {dirty ? <p role="status" className="text-sm text-muted">You have unsaved visit changes.</p> : null}
        <div className="flex flex-wrap gap-3">
        <button disabled={pending || serverChanged} className={buttonClass}>
          {pending
            ? 'Saving…'
            : sourceVisit.completedAt
              ? 'Save visit corrections'
              : 'Save and complete visit'}
        </button>
        {dirty ? <button type="button" disabled={pending} onClick={discard} className={secondaryClass}>{serverChanged ? 'Discard changes and load latest' : 'Discard changes'}</button> : null}
        </div>
      </form>
    </section>
  )
}
export default VisitForm
