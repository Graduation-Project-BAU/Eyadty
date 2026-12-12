import { useRef, useState } from 'react'
import { useDispatch, useStore } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { useChangePasswordMutation } from '../../store/api/authApi'
import { sessionCleared } from '../../store/authSlice'
import { getApiError } from '../../utility/apiError'
import { ROUTES } from '../../utility/constants'

const inputClass = 'min-h-12 w-full min-w-0 rounded-control border border-control-border bg-surface px-4 py-3 text-ink disabled:opacity-60'

function ChangePasswordForm() {
  const [clientError, setClientError] = useState('')
  const [showPasswords, setShowPasswords] = useState(false)
  const confirmationRef = useRef(null)
  const [changePassword, { isLoading, error, reset }] = useChangePasswordMutation()
  const dispatch = useDispatch()
  const store = useStore()
  const navigate = useNavigate()

  function handleChange() {
    setClientError('')
    reset()
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (isLoading) return
    const form = event.currentTarget
    const fields = new FormData(form)
    if (fields.get('newPassword') !== fields.get('confirmPassword')) {
      setClientError('Passwords do not match.')
      confirmationRef.current.focus()
      return
    }
    setClientError('')
    const { sessionId } = store.getState().auth
    const result = await changePassword({ currentPassword: fields.get('currentPassword'), newPassword: fields.get('newPassword') })
    if (!result.error) {
      form.reset()
      if (store.getState().auth.sessionId !== sessionId) return
      dispatch(sessionCleared({ sessionId, reason: 'password-changed' }))
      navigate(ROUTES.LOGIN, { replace: true })
    }
  }

  return (
    <section aria-labelledby="change-password-heading" className="rounded-panel border border-line bg-surface p-6 shadow-panel sm:p-8">
      <h2 id="change-password-heading">Change password</h2>
      <p className="mt-2 text-muted">Choose a new password for your account.</p>
      <form onSubmit={handleSubmit} onChange={handleChange} aria-busy={isLoading} className="mt-6">
        <fieldset disabled={isLoading} className="min-w-0">
          <legend className="sr-only">Change your account password</legend>
          <div>
            <label htmlFor="profile-current-password" className="mb-2 block text-sm font-semibold">Current password</label>
            <input id="profile-current-password" name="currentPassword" type={showPasswords ? 'text' : 'password'} autoComplete="current-password" required className={inputClass} />
          </div>
          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            <div className="min-w-0">
              <label htmlFor="profile-new-password" className="mb-2 block text-sm font-semibold">New password</label>
              <input id="profile-new-password" name="newPassword" type={showPasswords ? 'text' : 'password'} autoComplete="new-password" required minLength={6} pattern="(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[^a-zA-Z0-9]).{6,}" title="Use at least 6 characters, including uppercase and lowercase letters, a number, and a symbol." aria-describedby="profile-password-help" className={inputClass} />
            </div>
            <div className="min-w-0">
              <label htmlFor="profile-confirm-password" className="mb-2 block text-sm font-semibold">Confirm new password</label>
              <input ref={confirmationRef} id="profile-confirm-password" name="confirmPassword" type={showPasswords ? 'text' : 'password'} autoComplete="new-password" required minLength={6} aria-invalid={Boolean(clientError)} aria-describedby={clientError ? 'profile-password-error' : undefined} className={inputClass} />
            </div>
          </div>
          <label className="mt-4 flex min-h-11 items-center gap-3 text-sm font-medium"><input type="checkbox" checked={showPasswords} onChange={event => setShowPasswords(event.target.checked)} aria-controls="profile-current-password profile-new-password profile-confirm-password" className="size-4" />Show passwords</label>
        </fieldset>
        <p id="profile-password-help" className="mt-3 text-sm text-muted">At least 6 characters, including uppercase and lowercase letters, a number, and a symbol.</p>
        {clientError || error ? <p id="profile-password-error" role="alert" className="mt-4 text-sm text-danger">{clientError || getApiError(error, 'We couldn’t change your password. Please try again.')}</p> : null}
        <div className="mt-6 flex flex-col items-start justify-between gap-4 border-t border-line pt-5 sm:flex-row sm:items-center">
          <p className="text-sm text-muted">After changing your password, sign in again on all devices.</p>
          <button type="submit" disabled={isLoading} className="min-h-12 w-full shrink-0 rounded-control bg-action px-5 py-3 font-semibold text-on-action hover:bg-action-hover disabled:cursor-wait disabled:opacity-60 sm:w-auto">{isLoading ? 'Updating…' : 'Update password'}</button>
        </div>
      </form>
    </section>
  )
}

export default ChangePasswordForm
