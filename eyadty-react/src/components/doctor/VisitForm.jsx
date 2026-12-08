import { useState } from 'react'
import {
  useCompleteVisitMutation,
  useUpdateVisitMutation,
} from '../../store/api/doctorWorkspaceApi'
import FormField from '../common/FormField'
import { getApiError } from '../../utility/apiError'
import { panelClass, buttonClass } from '../../utility/styles'
function VisitForm({ visit, onSaved }) {
  const [complete, completion] = useCompleteVisitMutation()
  const [update, correction] = useUpdateVisitMutation()
  const [validation, setValidation] = useState('')
  const pending = completion.isLoading || correction.isLoading
  const error = completion.error || correction.error
  async function submit(event) {
    event.preventDefault()
    if (pending) return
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
    const result = await (visit.completedAt ? update : complete)({
      id: visit.id,
      ...details,
    })
    if (!result.error)
      onSaved(
        visit.completedAt ? 'Visit corrections saved.' : 'Visit completed.',
      )
  }
  return (
    <section className={panelClass}>
      <h2>
        {visit.completedAt ? 'Correct completed visit' : 'Complete visit'}
      </h2>
      <p className="mt-3 text-muted">
        Patient instructions are visible to the patient. Private notes are
        available only through authorized doctor access.
      </p>
      <form onSubmit={submit} className="mt-6 space-y-5">
        <fieldset disabled={pending} className="min-w-0 space-y-5">
          <legend className="sr-only">Clinical visit information</legend>
          <FormField
            as="textarea"
            rows={3}
            label="Complaint"
            name="complaint"
            required
            defaultValue={visit.complaint}
          />
          <FormField
            as="textarea"
            rows={3}
            label="Diagnosis"
            name="diagnosis"
            required
            defaultValue={visit.diagnosis}
          />
          <FormField
            as="textarea"
            rows={3}
            label="Instructions for the patient"
            name="patientInstructions"
            defaultValue={visit.patientInstructions}
          />
          <FormField
            as="textarea"
            rows={3}
            label="Private notes (doctor only)"
            name="privateNotes"
            defaultValue={visit.privateNotes}
          />
        </fieldset>
        {validation || error ? (
          <p role="alert" className="text-danger">
            {validation || getApiError(error)}
          </p>
        ) : null}
        <button disabled={pending} className={buttonClass}>
          {pending
            ? 'Saving…'
            : visit.completedAt
              ? 'Save visit corrections'
              : 'Save and complete visit'}
        </button>
      </form>
    </section>
  )
}
export default VisitForm
