import { messages, translate, t } from '../../i18n/index.js'
import { useTranslation } from 'react-i18next'
import { useEffect, useState } from 'react'
import {
  useCreatePrescriptionMutation,
  useUpdatePrescriptionMutation,
} from '../../store/api/doctorWorkspaceApi'
import FormField from '../common/FormField'
import { getApiError } from '../../utility/apiError'
import { panelClass, buttonClass, secondaryClass } from '../../utility/styles'
const medicationRows = prescription => (prescription?.items ?? [{}]).map((item, index) => ({ ...item, key: item.id != null ? `medication-${item.id}` : `new-${index}` }))
function PrescriptionEditor({ visitId, prescription, onSaved, onDirtyChange }) {
  useTranslation()
  const [sourcePrescription, setSourcePrescription] = useState(prescription)
  const [dirty, setDirty] = useState(false)
  const [revision, setRevision] = useState(0)
  const [rows, setRows] = useState(() => medicationRows(prescription))
  const [create, creation] = useCreatePrescriptionMutation()
  const [update, correction] = useUpdatePrescriptionMutation()
  const [validation, setValidation] = useState('')
  const pending = creation.isLoading || correction.isLoading
  const error = creation.error || correction.error
  const serverChanged = JSON.stringify(prescription) !== JSON.stringify(sourcePrescription)
  if (!dirty && !pending && serverChanged) {
    setSourcePrescription(prescription)
    setRows(medicationRows(prescription))
  }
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
      setValidation(messages.completeTheRequiredFieldsForEveryMedication)
      return
    }
    if (items.some((item) => (item.quantity != null) !== Boolean(item.unit))) {
      setValidation(messages.quantityAndUnitMustBeEnteredTogether)
      return
    }
    setValidation('')
    const result = await (sourcePrescription
      ? update({ id: sourcePrescription.id, items })
      : create({ visitId, items }))
    if (!result.error) {
      setDirty(false)
      onSaved(messages.prescriptionSaved)
    }
  }
  return (
    <section className={panelClass}>
      <h2>
        {translate(sourcePrescription
          ? t('editPrescription', { value0: translate(sourcePrescription.id) })
          : messages.createPrescription)}
      </h2>
      {dirty && serverChanged ? <p role="alert" className="mt-4 text-danger">{t('thisPrescriptionWasUpdatedWhileYouWereEditing')}</p> : null}
      <form key={`${revision}:${JSON.stringify(sourcePrescription)}`} onSubmit={submit} onChange={() => setDirty(true)} className="mt-6 space-y-6">
        <fieldset disabled={pending} className="min-w-0 space-y-6">
          <legend className="sr-only">{t('medicationItems')}</legend>
          {rows.map((row, index) => (
            <fieldset
              key={row.key}
              className="min-w-0 rounded-control border border-line p-4"
            >
              <legend className="px-2 font-semibold">{t('medication')}{translate(index + 1)}
              </legend>
              <div className="grid gap-4 md:grid-cols-2">
                {[
                  ['medicationName', messages.medicationName, 200],
                  ['dose', messages.dose, 200],
                  ['frequency', messages.frequency, 200],
                  ['duration', messages.duration, 100],
                ].map(([name, label, max]) => (
                  <FormField
                    key={name}
                    label={t('indexedLabel', { label: translate(label), index: index + 1 })}
                    name={`${row.key}-${name}`}
                    defaultValue={row[name] ?? ''}
                    maxLength={max}
                    required
                  />
                ))}
                <FormField
                  label={t('quantity', { value0: translate(index + 1) })}
                  name={`${row.key}-quantity`}
                  type="number"
                  min="0.01"
                  step="0.01"
                  defaultValue={row.quantity ?? ''}
                />
                <FormField
                  label={t('unit', { value0: translate(index + 1) })}
                  name={`${row.key}-unit`}
                  maxLength={50}
                  defaultValue={row.unit ?? ''}
                />
                <FormField
                  as="textarea"
                  rows={2}
                  label={t('medicationInstructions', { value0: translate(index + 1) })}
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
              >{t('removeMedication')}{translate(index + 1)}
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
          >{t('addMedication')}</button>
        </fieldset>
        {validation || error ? (
          <p role="alert" className="text-danger">
            {translate(validation || getApiError(error))}
          </p>
        ) : null}
        {dirty ? <p role="status" className="text-sm text-muted">{t('youHaveUnsavedPrescriptionChanges')}</p> : null}
        <div className="flex flex-wrap gap-3">
        <button disabled={pending || serverChanged} className={buttonClass}>
          {translate(pending ? messages.saving : messages.savePrescription)}
        </button>
        {dirty ? <button type="button" disabled={pending} onClick={discard} className={secondaryClass}>{translate(serverChanged ? messages.discardChangesAndLoadLatest : messages.discardChanges)}</button> : null}
        </div>
      </form>
    </section>
  )
}
export default PrescriptionEditor
