import { messages, t, translate } from '../../i18n/index.js'
import { useTranslation } from 'react-i18next'
import { useState } from 'react'
import {
  useGetDoctorProfileQuery,
  useUpdateDoctorProfileMutation,
  useGetMyWorkingHoursQuery,
} from '../../store/api/doctorWorkspaceApi'
import Page from '../../components/common/Page'
import QueryState from '../../components/common/QueryState'
import FormField from '../../components/common/FormField'
import ChangePasswordForm from '../../components/profile/ChangePasswordForm'
import { days, slotTime } from '../../utility/clinic'
import { getApiError } from '../../utility/apiError'
import { panelClass, buttonClass, secondaryClass } from '../../utility/styles'
function ProfileForm({ profile }) {
  useTranslation()
  const [update, { isLoading, error }] = useUpdateDoctorProfileMutation()
  const [feedback, setFeedback] = useState('')
  async function submit(event) {
    event.preventDefault()
    if (isLoading) return
    const fields = new FormData(event.currentTarget)
    const fullName = String(fields.get('fullName') ?? '').trim()
    if (!fullName) {
      setFeedback(messages.pleaseEnterYourFullName)
      return
    }
    setFeedback('')
    const result = await update({
      fullName,
      phoneNumber: String(fields.get('phoneNumber') ?? '').trim() || null,
    })
    if (!result.error) setFeedback(messages.profileSaved)
  }
  return (
    <section className={panelClass}>
      <h2>{t('personalInformation')}</h2>
      <p className="mt-3">{profile.email}</p>
      <p className="mt-2 text-muted">
        {translate(profile.specialty)} · {translate(profile.departmentName)} ·{translate(' ')}
        {translate(profile.appointmentDurationMinutes)}{t('minutesPerAppointment')}</p>
      <p className="mt-2 text-sm text-muted">{t('administrativeDetailsAreManagedByTheClinicAdministrator')}</p>
      <form className="mt-6 space-y-5" onSubmit={submit}>
        <fieldset disabled={isLoading} className="space-y-5">
          <legend className="sr-only">{t('doctorPersonalInformation')}</legend>
          <FormField
            label={t('fullName')}
            name="fullName"
            defaultValue={profile.fullName}
            maxLength={150}
            required
          />
          <FormField
            label={t('phoneNumber')}
            name="phoneNumber"
            type="tel"
            defaultValue={profile.phoneNumber ?? ''}
            maxLength={30}
          />
        </fieldset>
        {error ? (
          <p role="alert" className="text-danger">
            {translate(getApiError(error))}
          </p>
        ) : null}
        {feedback ? <p role="status">{translate(feedback)}</p> : null}
        <button disabled={isLoading} className={buttonClass}>
          {translate(isLoading ? messages.saving : messages.savePersonalInformation)}
        </button>
      </form>
    </section>
  )
}
function DoctorProfile() {
  useTranslation()
  const query = useGetDoctorProfileQuery()
  const hours = useGetMyWorkingHoursQuery()
  return (
    <Page
      title={t('myDoctorProfile')}
      actions={
        <button
          disabled={query.isFetching || hours.isFetching}
          onClick={() => {
            query.refetch()
            hours.refetch()
          }}
          className={secondaryClass}
        >{t('refresh')}</button>
      }
    >
      <QueryState query={query} />
      {query.currentData && !query.error ? (
        <div className="space-y-6">
          <ProfileForm key={query.currentData.id} profile={query.currentData} />
          <section className={panelClass}>
            <h2>{t('myWorkingHours')}</h2>
            <p className="mt-3 text-muted">{t('clinicTimeAsiaAmmanAskTheAdministratorTo')}</p>
            <QueryState
              query={hours}
              empty={!hours.currentData?.length}
              emptyMessage={t('noWorkingPeriodsConfigured')}
            />
            <ul className="mt-4 divide-y divide-line">
              {!hours.error &&
                hours.currentData?.map((period, index) => (
                  <li
                    key={index}
                    className="flex flex-wrap justify-between gap-3 py-3"
                  >
                    <span>{translate(days[period.dayOfWeek])}</span>
                    <span>
                      {translate(slotTime(period.startTime))}–{translate(slotTime(period.endTime))}
                    </span>
                  </li>
                ))}
            </ul>
          </section>
          <ChangePasswordForm />
        </div>
      ) : null}
    </Page>
  )
}
export default DoctorProfile
