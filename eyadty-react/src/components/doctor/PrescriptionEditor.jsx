import { useState } from 'react'
import {
  useCreatePrescriptionMutation,
  useUpdatePrescriptionMutation,
} from '../../store/api/doctorWorkspaceApi'
import FormField from '../common/FormField'
import { getApiError } from '../../utility/apiError'
import { panelClass, buttonClass, secondaryClass } from '../../utility/styles'
function PrescriptionEditor({ visitId, prescription, onSaved }) {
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
  async function submit(event) {
    event.preventDefault()
    if (pending) return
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
    const result = await (prescription
      ? update({ id: prescription.id, items })
      : create({ visitId, items }))
    if (!result.error) onSaved('Prescription saved.')
  }
  return (
    <section className={panelClass}>
      <h2>
        {prescription
          ? `Edit prescription #${prescription.id}`
          : 'Create prescription'}
      </h2>
      <form onSubmit={submit} className="mt-6 space-y-6">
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
                onClick={() =>
                  setRows((previous) =>
                    previous.filter((item) => item.key !== row.key),
                  )
                }
              >
                Remove medication {index + 1}
              </button>
            </fieldset>
          ))}
          <button
            type="button"
            className={secondaryClass}
            onClick={() =>
              setRows((previous) => [...previous, { key: crypto.randomUUID() }])
            }
          >
            Add medication
          </button>
        </fieldset>
        {validation || error ? (
          <p role="alert" className="text-danger">
            {validation || getApiError(error)}
          </p>
        ) : null}
        <button disabled={pending} className={buttonClass}>
          {pending ? 'Saving…' : 'Save prescription'}
        </button>
      </form>
    </section>
  )
}
export default PrescriptionEditor
