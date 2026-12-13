import { messages, translate, t } from '../../i18n/index.js'
import { useTranslation } from 'react-i18next'
import { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import {
  useForgotPasswordMutation,
  useResetPasswordMutation,
} from '../../store/api/authApi'
import { sessionCleared } from '../../store/authSlice'
import FormField from '../../components/common/FormField'
import Page from '../../components/common/Page'
import { getApiError } from '../../utility/apiError'
import { roleHome } from '../../utility/roleRoutes'
import { buttonClass, secondaryClass, panelClass } from '../../utility/styles'
function PasswordRecovery({ mode = 'request' }) {
  useTranslation()
  const location = useLocation()
  const [request, requesting] = useForgotPasswordMutation()
  const [resetPassword, resetting] = useResetPasswordMutation()
  const [validation, setValidation] = useState('')
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const session = useSelector((state) => state.auth)
  const pending = requesting.isLoading || resetting.isLoading
  const error = requesting.error || resetting.error
  async function submit(event) {
    event.preventDefault()
    if (pending) return
    const form = event.currentTarget
    const fields = new FormData(form)
    const email = String(fields.get('email') ?? '').trim()
    setValidation('')
    if (mode === 'request') {
      const result = await request({ email })
      if (!result.error)
        navigate('/reset-password', { state: { email, requested: true } })
      return
    }
    if (fields.get('newPassword') !== fields.get('confirmPassword')) {
      setValidation(messages.passwordsDoNotMatch)
      return
    }
    const result = await resetPassword({
      email,
      code: String(fields.get('code') ?? '').trim(),
      newPassword: String(fields.get('newPassword') ?? ''),
    })
    if (!result.error) {
      form.reset()
      dispatch(sessionCleared({ reason: 'password-changed' }))
      navigate('/login', { replace: true, state: { email } })
    }
  }
  if (session.token) return <Navigate to={roleHome(session.role)} replace />
  return (
    <div className="mx-auto max-w-lg">
      <Page
        title={translate(
          mode === 'request' ? messages.forgotYourPassword : messages.resetYourPassword
        )}
        description={translate(
          mode === 'request'
            ? messages.requestACodeToRecoverYourAccount
            : messages.enterTheCodeSentToYourEmailAnd
        )}
      >
        {location.state?.requested ? (
          <p role="status" className="mb-6 text-primary-800">{t('ifTheAccountIsEligibleACodeWill')}</p>
        ) : null}
        <form onSubmit={submit} className={`${panelClass} space-y-5`}>
          <fieldset disabled={pending} className="space-y-5">
            <legend className="sr-only">{t('passwordRecovery')}</legend>
            <FormField
              label={t('emailAddress')}
              name="email"
              type="email"
              required
              maxLength={256}
              autoComplete="username"
              defaultValue={location.state?.email ?? ''}
            />
            {mode === 'reset' ? (
              <>
                <FormField
                  label={t('verificationCode')}
                  name="code"
                  required
                  inputMode="numeric"
                  pattern="[0-9]{6}"
                  maxLength={6}
                  autoComplete="one-time-code"
                />
                <FormField
                  label={t('newPassword')}
                  name="newPassword"
                  type="password"
                  required
                  minLength={6}
                  autoComplete="new-password"
                />
                <FormField
                  label={t('confirmNewPassword')}
                  name="confirmPassword"
                  type="password"
                  required
                  minLength={6}
                  autoComplete="new-password"
                />
                <p className="text-sm text-muted">{t('useUppercaseAndLowercaseLettersANumberAnd')}</p>
              </>
            ) : null}
          </fieldset>
          {validation || error ? (
            <p role="alert" className="text-danger">
              {translate(validation || getApiError(error))}
            </p>
          ) : null}
          <button disabled={pending} className={`${buttonClass} w-full`}>
            {translate(pending
              ? messages.pleaseWait
              : mode === 'request'
                ? messages.sendVerificationCode
                : messages.resetPassword)}
          </button>
        </form>
        <div className="mt-6 flex flex-wrap justify-between gap-3">
          <Link to="/login" className={secondaryClass}>{t('backToSignIn')}</Link>
          <Link
            to={mode === 'reset' ? '/forgot-password' : '/reset-password'}
            className={secondaryClass}
          >
            {translate(mode === 'reset' ? messages.requestAnotherCode : messages.haveCode)}
          </Link>
        </div>
      </Page>
    </div>
  )
}
export default PasswordRecovery
