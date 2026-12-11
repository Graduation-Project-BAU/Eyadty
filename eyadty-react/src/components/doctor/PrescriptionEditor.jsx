import { useEffect, useState } from 'react'
import {
  useCreatePrescriptionMutation,
  useUpdatePrescriptionMutation,
} from '../../store/api/doctorWorkspaceApi'
import FormField from '../common/FormField'
import { getApiError } from '../../utility/apiError'
import { panelClass, buttonClass, secondaryClass } from '../../utility/styles'
const medicationRows = prescription => (prescription?.items ?? [{}]).map(item => ({ ...item, key: crypto.randomUUID() }))
function PrescriptionEditor({ visitId, prescription, onSaved, onDirtyChange }) {
  const [sourcePrescription, setSourcePrescription] = useState(prescription)
  const [dirty, setDirty] = useState(false)
  const [revision, setRevision] = useState(0)
  const [rows, setRows] = useState(() =>
    (prescription?.items ?? [{}]).map((item) => ({
      ...item,
      key: crypto.randomUUID(),
    })),
  )
  const [create, creation] = useCreatePrescriptionMutation()
  const [update, correction] = useUpdatePrescriptionMutation()
  const [validation, setValidation] = useState('')
  const pending = creation.isLoading || correction.isLoading
  const error = creation.error || correction.error
  const serverChanged = JSON.stringify(prescription) !== JSON.stringify(sourcePrescription)
  useEffect(() => {
    if (!dirty && !pending && serverChanged) {
      setSourcePrescription(prescription)
      setRows(medicationRows(prescription))
    }
  }, [dirty, pending, serverChanged, prescription])
  useEffect(() => { onDirtyChange?.(dirty || pending) }, [dirty, pending, onDirtyChange])
  useEffect(() => () => onDirtyChange?.(false), [onDirtyChange])
  function discard() {
    setSourcePrescription(prescription)
    setRows(medicationRows(prescription))
    setRevision(previous => previous + 1)
    setDirty(false)
    setValidation('')
    creation.reset()
    correction.reset()
  }
  async function submit(event) {
    event.preventDefault()
    if (pending || serverChanged) return
    const fields = new FormData(event.currentTarget)
    const items = rows.map((row) => {
      const field = (name) =>
        String(fields.get(`${row.key}-${name}`) ?? '').trim()
      return {
        medicationName: field('medicationName'),
        dose: field('dose'),
        frequency: field('frequency'),
        duration: field('duration'),
        quantity: field('quantity') ? Number(field('quantity')) : null,
        unit: field('unit') || null,
        instructions: field('instructions') || null,
      }
    })
    if (
      items.some(
        (item) =>
          !item.medicationName ||
          !item.dose ||
          !item.frequency ||
          !item.duration,
      )
    ) {
      setValidation('Complete the required fields for every medication.')
      return
    }
    if (items.some((item) => (item.quantity != null) !== Boolean(item.unit))) {
      setValidation('Quantity and unit must be entered together.')
      return
    }
    setValidation('')
    const result = await (sourcePrescription
      ? update({ id: sourcePrescription.id, items })
      : create({ visitId, items }))
    if (!result.error) {
      setDirty(false)
      onSaved('Prescription saved.')
    }
  }
  return (
    <section className={panelClass}>
      <h2>
        {sourcePrescription
          ? `Edit prescription #${sourcePrescription.id}`
          : 'Create prescription'}
      </h2>
      {dirty && serverChanged ? <p role="alert" className="mt-4 text-danger">This prescription was updated while you were editing. Load the latest version before saving.</p> : null}
      <form key={`${revision}:${JSON.stringify(sourcePrescription)}`} onSubmit={submit} onChange={() => setDirty(true)} className="mt-6 space-y-6">
        <fieldset disabled={pending} className="min-w-0 space-y-6">
          <legend className="sr-only">Medication items</legend>
          {rows.map((row, index) => (
            <fieldset
              key={row.key}
              className="min-w-0 rounded-control border border-line p-4"
            >
              <legend className="px-2 font-semibold">
                Medication {index + 1}
              </legend>
              <div className="grid gap-4 md:grid-cols-2">
                {[
                  ['medicationName', 'Medication name', 200],
                  ['dose', 'Dose', 200],
                  ['frequency', 'Frequency', 200],
                  ['duration', 'Duration', 100],
                ].map(([name, label, max]) => (
                  <FormField
                    key={name}
                    label={`${label} (${index + 1})`}
                    name={`${row.key}-${name}`}
                    defaultValue={row[name] ?? ''}
                    maxLength={max}
                    required
                  />
                ))}
                <FormField
                  label={`Quantity (${index + 1})`}
                  name={`${row.key}-quantity`}
                  type="number"
                  min="0.01"
                  step="0.01"
                  defaultValue={row.quantity ?? ''}
                />
                <FormField
                  label={`Unit (${index + 1})`}
                  name={`${row.key}-unit`}
                  maxLength={50}
                  defaultValue={row.unit ?? ''}
                />
                <FormField
                  as="textarea"
                  rows={2}
                  label={`Medication instructions (${index + 1})`}
                  name={`${row.key}-instructions`}
                  maxLength={1000}
                  defaultValue={row.instructions ?? ''}
                />
              </div>
              <button
                type="button"
                disabled={rows.length === 1}
                className={`${secondaryClass} mt-4`}
                onClick={() => {
                  setDirty(true)
                  setRows((previous) =>
                    previous.filter((item) => item.key !== row.key),
                  )
                }}
              >
                Remove medication {index + 1}
              </button>
            </fieldset>
          ))}
          <button
            type="button"
            className={secondaryClass}
            onClick={() => {
              setDirty(true)
              setRows((previous) => [...previous, { key: crypto.randomUUID() }])
            }}
          >
            Add medication
          </button>
        </fieldset>
        {validation || error ? (
          <p role="alert" className="text-danger">
            {validation || getApiError(error)}
          </p>
        ) : null}
        {dirty ? <p role="status" className="text-sm text-muted">You have unsaved prescription changes.</p> : null}
        <div className="flex flex-wrap gap-3">
        <button disabled={pending || serverChanged} className={buttonClass}>
          {pending ? 'Saving…' : 'Save prescription'}
        </button>
        {dirty ? <button type="button" disabled={pending} onClick={discard} className={secondaryClass}>{serverChanged ? 'Discard changes and load latest' : 'Discard changes'}</button> : null}
        </div>
      </form>
    </section>
  )
}
export default PrescriptionEditor
