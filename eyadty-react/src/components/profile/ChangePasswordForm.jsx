import { messages, t, translate } from '../../i18n/index.js'
import { useTranslation } from 'react-i18next'
import { useRef, useState } from 'react'
import { useDispatch, useStore } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { useChangePasswordMutation } from '../../store/api/authApi'
import { sessionCleared } from '../../store/authSlice'
import { getApiError } from '../../utility/apiError'
import { ROUTES } from '../../utility/constants'

const inputClass = 'min-h-12 w-full min-w-0 rounded-control border border-control-border bg-surface px-4 py-3 text-ink disabled:opacity-60'

function ChangePasswordForm() {
  useTranslation()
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
      setClientError(messages.passwordsDoNotMatch)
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
      <h2 id="change-password-heading">{t('changePassword')}</h2>
      <p className="mt-2 text-muted">{t('chooseANewPasswordForYourAccount')}</p>
      <form onSubmit={handleSubmit} onChange={handleChange} aria-busy={isLoading} className="mt-6">
        <fieldset disabled={isLoading} className="min-w-0">
          <legend className="sr-only">{t('changeYourAccountPassword')}</legend>
          <div>
            <label htmlFor="profile-current-password" className="mb-2 block text-sm font-semibold">{t('currentPassword')}</label>
            <input id="profile-current-password" name="currentPassword" type={showPasswords ? 'text' : 'password'} autoComplete="current-password" required className={inputClass} />
          </div>
          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            <div className="min-w-0">
              <label htmlFor="profile-new-password" className="mb-2 block text-sm font-semibold">{t('newPassword')}</label>
              <input id="profile-new-password" name="newPassword" type={showPasswords ? 'text' : 'password'} autoComplete="new-password" required minLength={6} pattern="(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[^a-zA-Z0-9]).{6,}" title={t('useAtLeast6CharactersIncludingUppercaseAnd')} aria-describedby="profile-password-help" className={inputClass} />
            </div>
            <div className="min-w-0">
              <label htmlFor="profile-confirm-password" className="mb-2 block text-sm font-semibold">{t('confirmNewPassword')}</label>
              <input ref={confirmationRef} id="profile-confirm-password" name="confirmPassword" type={showPasswords ? 'text' : 'password'} autoComplete="new-password" required minLength={6} aria-invalid={Boolean(clientError)} aria-describedby={clientError ? 'profile-password-error' : undefined} className={inputClass} />
            </div>
          </div>
          <label className="mt-4 flex min-h-11 items-center gap-3 text-sm font-medium"><input type="checkbox" checked={showPasswords} onChange={event => setShowPasswords(event.target.checked)} aria-controls="profile-current-password profile-new-password profile-confirm-password" className="size-4" />{t('showPasswords')}</label>
        </fieldset>
        <p id="profile-password-help" className="mt-3 text-sm text-muted">{t('atLeast6CharactersIncludingUppercaseAndLowercase')}</p>
        {clientError || error ? <p id="profile-password-error" role="alert" className="mt-4 text-sm text-danger">{translate(clientError || getApiError(error, messages.weCouldntChangeYourPasswordPleaseTryAgain))}</p> : null}
        <div className="mt-6 flex flex-col items-start justify-between gap-4 border-t border-line pt-5 sm:flex-row sm:items-center">
          <p className="text-sm text-muted">{t('afterChangingYourPasswordSignInAgainOn')}</p>
          <button type="submit" disabled={isLoading} className="min-h-12 w-full shrink-0 rounded-control bg-action px-5 py-3 font-semibold text-on-action hover:bg-action-hover disabled:cursor-wait disabled:opacity-60 sm:w-auto">{translate(isLoading ? messages.updating : messages.updatePassword)}</button>
        </div>
      </form>
    </section>
  )
}

export default ChangePasswordForm
