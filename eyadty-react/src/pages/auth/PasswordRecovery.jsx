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
      setValidation('Passwords do not match.')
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
        title={
          mode === 'request' ? 'Forgot your password?' : 'Reset your password'
        }
        description={
          mode === 'request'
            ? 'Request a code to recover your account.'
            : 'Enter the code sent to your email and choose a new password.'
        }
      >
        {location.state?.requested ? (
          <p role="status" className="mb-6 text-primary-800">
            If the account is eligible, a code will arrive by email. Codes
            expire after 10 minutes.
          </p>
        ) : null}
        <form onSubmit={submit} className={`${panelClass} space-y-5`}>
          <fieldset disabled={pending} className="space-y-5">
            <legend className="sr-only">Password recovery</legend>
            <FormField
              label="Email address"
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
                  label="Verification code"
                  name="code"
                  required
                  inputMode="numeric"
                  pattern="[0-9]{6}"
                  maxLength={6}
                  autoComplete="one-time-code"
                />
                <FormField
                  label="New password"
                  name="newPassword"
                  type="password"
                  required
                  minLength={6}
                  autoComplete="new-password"
                />
                <FormField
                  label="Confirm new password"
                  name="confirmPassword"
                  type="password"
                  required
                  minLength={6}
                  autoComplete="new-password"
                />
                <p className="text-sm text-muted">
                  Use uppercase and lowercase letters, a number, and a symbol.
                </p>
              </>
            ) : null}
          </fieldset>
          {validation || error ? (
            <p role="alert" className="text-danger">
              {validation || getApiError(error)}
            </p>
          ) : null}
          <button disabled={pending} className={`${buttonClass} w-full`}>
            {pending
              ? 'Please wait…'
              : mode === 'request'
                ? 'Send verification code'
                : 'Reset password'}
          </button>
        </form>
        <div className="mt-6 flex flex-wrap justify-between gap-3">
          <Link to="/login" className={secondaryClass}>
            Back to sign in
          </Link>
          <Link
            to={mode === 'reset' ? '/forgot-password' : '/reset-password'}
            className={secondaryClass}
          >
            {mode === 'reset' ? 'Request another code' : 'I have a code'}
          </Link>
        </div>
      </Page>
    </div>
  )
}
export default PasswordRecovery
