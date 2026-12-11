import { useEffect, useState } from 'react'
import { useUpdateMyProfileMutation } from '../../store/api/patientsApi'
import { getApiError } from '../../utility/apiError'
import UnsavedChangesGuard from '../common/UnsavedChangesGuard'

const inputClass = 'min-h-12 w-full min-w-0 rounded-control border border-control-border bg-surface px-4 py-3 text-ink placeholder:text-muted disabled:opacity-60'
const toDraft = profile => ({ fullName: profile.fullName, phoneNumber: profile.phoneNumber ?? '', dateOfBirth: profile.dateOfBirth })

function PersonalInformationForm({ profile }) {
  const [draft, setDraft] = useState(() => toDraft(profile))
  const [saved, setSaved] = useState(() => toDraft(profile))
  const serverSignature = JSON.stringify(toDraft(profile))
  const [sourceSignature, setSourceSignature] = useState(serverSignature)
  const [feedback, setFeedback] = useState('')
  const [clientError, setClientError] = useState('')
  const [updateProfile, { isLoading, error, reset }] = useUpdateMyProfileMutation()
  const dirty = JSON.stringify(draft) !== JSON.stringify(saved)
  const serverChanged = serverSignature !== sourceSignature
  useEffect(() => {
    if (dirty || isLoading || !serverChanged) return
    const latest = JSON.parse(serverSignature)
    setDraft(latest)
    setSaved(latest)
    setSourceSignature(serverSignature)
  }, [dirty, isLoading, serverChanged, serverSignature])
  const [maxDateOfBirth] = useState(() => {
    const today = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Amman', year: 'numeric', month: '2-digit', day: '2-digit',
    }).formatToParts(new Date())
    const part = name => today.find(item => item.type === name).value
    return `${part('year')}-${part('month')}-${part('day')}`
  })

  function handleChange(event) {
    const { name, value } = event.target
    setDraft(previous => ({ ...previous, [name]: value }))
    setFeedback('')
    setClientError('')
    reset()
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (isLoading || serverChanged) return
    setFeedback('')
    const fields = new FormData(event.currentTarget)
    const details = {
      fullName: String(fields.get('fullName') ?? '').trim(),
      phoneNumber: String(fields.get('phoneNumber') ?? '').trim() || null,
      dateOfBirth: String(fields.get('dateOfBirth') ?? ''),
    }
    if (!details.fullName) { setClientError('Please enter your full name.'); return }
    setClientError('')
    const result = await updateProfile(details)
    if (!result.error) {
      setDraft({ ...details, phoneNumber: details.phoneNumber ?? '' })
      setSaved({ ...details, phoneNumber: details.phoneNumber ?? '' })
      setFeedback('Your personal information was saved.')
    }
  }

  function handleReset(event) {
    event.preventDefault()
    if (isLoading) return
    setDraft(toDraft(profile))
    setSaved(toDraft(profile))
    setSourceSignature(serverSignature)
    setFeedback('')
    setClientError('')
    reset()
  }

  return (
    <section aria-labelledby="personal-information-heading" className="rounded-panel border border-line bg-surface p-6 shadow-panel sm:p-8">
      <UnsavedChangesGuard dirty={dirty} pending={isLoading} />
      <h2 id="personal-information-heading">Personal information</h2>
      <p className="mt-2 text-muted">Keep your account details up to date.</p>
      {dirty && serverChanged ? <p role="alert" className="mt-4 rounded-control border border-line p-4 text-sm text-danger">Your profile was updated while you were editing. Use Reset to load the latest details before saving.</p> : null}
      <form onSubmit={handleSubmit} onReset={handleReset} aria-busy={isLoading} className="mt-6">
        <fieldset disabled={isLoading} className="min-w-0 space-y-5">
          <legend className="sr-only">Your personal information</legend>
          <div>
            <label htmlFor="profile-full-name" className="mb-2 block text-sm font-semibold">Full name</label>
            <input id="profile-full-name" name="fullName" type="text" autoComplete="name" required maxLength={150} pattern=".*\S.*" value={draft.fullName} onChange={handleChange} className={inputClass} />
          </div>
          <div>
            <label htmlFor="profile-email" className="mb-2 block text-sm font-semibold">Email address</label>
            <input id="profile-email" type="email" autoComplete="email" readOnly value={profile.email ?? ''} aria-describedby="profile-email-help" className={`${inputClass} bg-primary-50`} />
            <p id="profile-email-help" className="mt-2 text-sm text-muted">Your verified email address cannot be changed here.</p>
          </div>
          <div>
            <label htmlFor="profile-phone-number" className="mb-2 block text-sm font-semibold">Phone number</label>
            <input id="profile-phone-number" name="phoneNumber" type="tel" autoComplete="tel" maxLength={30} value={draft.phoneNumber} onChange={handleChange} className={inputClass} />
          </div>
          <div className="sm:w-1/2 sm:pr-3">
            <label htmlFor="profile-date-of-birth" className="mb-2 block text-sm font-semibold">Date of birth</label>
            <input id="profile-date-of-birth" name="dateOfBirth" type="date" autoComplete="bday" required max={maxDateOfBirth} value={draft.dateOfBirth} onChange={handleChange} className={inputClass} />
          </div>
        </fieldset>
        {clientError || error ? <p role="alert" className="mt-5 text-sm text-danger">{clientError || getApiError(error, 'We couldn’t save your profile. Please try again.')}</p> : null}
        <div role="status" aria-atomic="true">{feedback ? <p className="mt-5 rounded-control bg-primary-50 p-4 text-sm text-primary-800">{feedback}</p> : null}</div>
        <div className="mt-6 flex flex-col-reverse justify-end gap-3 border-t border-line pt-5 sm:flex-row">
          <button type="reset" disabled={isLoading || (!dirty && !serverChanged)} className="min-h-12 rounded-control border border-control-border px-5 py-3 font-semibold text-primary-800 hover:bg-primary-50 disabled:opacity-60">Reset</button>
          <button type="submit" disabled={isLoading || !dirty || serverChanged} className="min-h-12 rounded-control bg-primary-700 px-5 py-3 font-semibold text-white hover:bg-primary-800 disabled:cursor-wait disabled:opacity-60">{isLoading ? 'Saving…' : 'Save changes'}</button>
        </div>
      </form>
    </section>
  )
}

export default PersonalInformationForm
