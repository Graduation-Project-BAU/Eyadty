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
  const [update, { isLoading, error }] = useUpdateDoctorProfileMutation()
  const [feedback, setFeedback] = useState('')
  async function submit(event) {
    event.preventDefault()
    if (isLoading) return
    const fields = new FormData(event.currentTarget)
    const fullName = String(fields.get('fullName') ?? '').trim()
    if (!fullName) {
      setFeedback('Please enter your full name.')
      return
    }
    setFeedback('')
    const result = await update({
      fullName,
      phoneNumber: String(fields.get('phoneNumber') ?? '').trim() || null,
    })
    if (!result.error) setFeedback('Profile saved.')
  }
  return (
    <section className={panelClass}>
      <h2>Personal information</h2>
      <p className="mt-3">{profile.email}</p>
      <p className="mt-2 text-muted">
        {profile.specialty} · {profile.departmentName} ·{' '}
        {profile.appointmentDurationMinutes} minutes per appointment
      </p>
      <p className="mt-2 text-sm text-muted">
        Administrative details are managed by the clinic administrator.
      </p>
      <form className="mt-6 space-y-5" onSubmit={submit}>
        <fieldset disabled={isLoading} className="space-y-5">
          <legend className="sr-only">Doctor personal information</legend>
          <FormField
            label="Full name"
            name="fullName"
            defaultValue={profile.fullName}
            maxLength={150}
            required
          />
          <FormField
            label="Phone number"
            name="phoneNumber"
            type="tel"
            defaultValue={profile.phoneNumber ?? ''}
            maxLength={30}
          />
        </fieldset>
        {error ? (
          <p role="alert" className="text-danger">
            {getApiError(error)}
          </p>
        ) : null}
        {feedback ? <p role="status">{feedback}</p> : null}
        <button disabled={isLoading} className={buttonClass}>
          {isLoading ? 'Saving…' : 'Save personal information'}
        </button>
      </form>
    </section>
  )
}
function DoctorProfile() {
  const query = useGetDoctorProfileQuery()
  const hours = useGetMyWorkingHoursQuery()
  return (
    <Page
      title="My doctor profile"
      actions={
        <button
          disabled={query.isFetching || hours.isFetching}
          onClick={() => {
            query.refetch()
            hours.refetch()
          }}
          className={secondaryClass}
        >
          Refresh
        </button>
      }
    >
      <QueryState query={query} />
      {query.currentData && !query.error ? (
        <div className="space-y-6">
          <ProfileForm key={query.currentData.id} profile={query.currentData} />
          <section className={panelClass}>
            <h2>My working hours</h2>
            <p className="mt-3 text-muted">
              Clinic time (Asia/Amman). Ask the administrator to change your
              schedule.
            </p>
            <QueryState
              query={hours}
              empty={!hours.currentData?.length}
              emptyMessage="No working periods configured."
            />
            <ul className="mt-4 divide-y divide-line">
              {!hours.error &&
                hours.currentData?.map((period, index) => (
                  <li
                    key={index}
                    className="flex flex-wrap justify-between gap-3 py-3"
                  >
                    <span>{days[period.dayOfWeek]}</span>
                    <span>
                      {slotTime(period.startTime)}–{slotTime(period.endTime)}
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
