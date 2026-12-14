import { messages, translate, t } from '../../i18n/index.js'
import { useTranslation } from 'react-i18next'
import { useState } from 'react'
import {
  useCreateDoctorMutation,
  useUpdateDoctorMutation,
} from '../../store/api/adminApi'
import FormField from '../common/FormField'
import { getApiError } from '../../utility/apiError'
import { buttonClass, secondaryClass, panelClass } from '../../utility/styles'
function DoctorForm({ doctor, departments, onSaved, onClose }) {
  useTranslation()
  const [create, creation] = useCreateDoctorMutation()
  const [update, updating] = useUpdateDoctorMutation()
  const [validation, setValidation] = useState('')
  const pending = creation.isLoading || updating.isLoading
  async function submit(event) {
    event.preventDefault()
    if (pending) return
    const form = event.currentTarget
    const fields = new FormData(form)
    const details = {
      fullName: String(fields.get('fullName') ?? '').trim(),
      specialty: String(fields.get('specialty') ?? '').trim(),
      bio: String(fields.get('bio') ?? '').trim() || null,
      appointmentDurationMinutes: Number(
        fields.get('appointmentDurationMinutes'),
      ),
      departmentId: Number(fields.get('departmentId')),
    }
    if (!details.fullName || !details.specialty) {
      setValidation(messages.nameAndSpecialtyAreRequired)
      return
    }
    if (!doctor) {
      details.email = String(fields.get('email') ?? '').trim()
      details.password = String(fields.get('password') ?? '')
    }
    setValidation('')
    const result = await (doctor
      ? update({ id: doctor.id, ...details })
      : create(details))
    if (!result.error) {
      form.reset()
      onSaved({
        message: doctor
          ? messages.doctorUpdated
          : messages.doctorCreatedEmailConfirmationIsRequiredBeforeTheir,
        email: doctor ? null : details.email,
      })
    }
  }
  return (
    <section className={panelClass}>
      <h2>{translate(doctor ? t('edit', { value0: doctor.fullName }) : messages.addDoctor)}</h2>
      <form onSubmit={submit} className="mt-6 space-y-5">
        <fieldset
          disabled={pending}
          className="grid min-w-0 gap-5 md:grid-cols-2"
        >
          <legend className="sr-only">{t('doctorDetails')}</legend>
          <FormField
            label={t('fullName')}
            name="fullName"
            required
            maxLength={150}
            defaultValue={doctor?.fullName ?? ''}
          />
          <FormField
            label={t('specialty')}
            name="specialty"
            required
            maxLength={100}
            defaultValue={doctor?.specialty ?? ''}
          />
          {!doctor ? (
            <>
              <FormField
                label={t('doctorEmail')}
                name="email"
                type="email"
                required
                maxLength={256}
                autoComplete="off"
              />
              <FormField
                label={t('initialPassword')}
                name="password"
                type="password"
                required
                minLength={6}
                autoComplete="new-password"
              />
            </>
          ) : null}
          <FormField
            label={t('appointmentDurationMinutes')}
            name="appointmentDurationMinutes"
            type="number"
            required
            min={1}
            step={1}
            defaultValue={doctor?.appointmentDurationMinutes ?? 30}
          />
          <FormField
            as="select"
            label={t('department')}
            name="departmentId"
            required
            defaultValue={doctor?.departmentId ?? departments[0]?.id}
          >
            {departments.map((department) => (
              <option key={department.id} value={department.id}>
                {translate(department.name)}
              </option>
            ))}
          </FormField>
          <FormField
            as="textarea"
            label={t('doctorBiography')}
            name="bio"
            rows={3}
            maxLength={1000}
            defaultValue={doctor?.bio ?? ''}
          />
        </fieldset>
        {validation || creation.error || updating.error ? (
          <p role="alert" className="text-danger">
            {translate(validation || getApiError(creation.error || updating.error))}
          </p>
        ) : null}
        <div className="flex flex-wrap gap-3">
          <button
            disabled={pending || !departments.length}
            className={buttonClass}
          >
            {translate(pending ? messages.saving : messages.saveDoctor)}
          </button>
          <button
            type="button"
            disabled={pending}
            className={secondaryClass}
            onClick={onClose}
          >{t('closeForm')}</button>
        </div>
      </form>
    </section>
  )
}
export default DoctorForm
