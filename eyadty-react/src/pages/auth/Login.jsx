import { messages, t, translate } from '../../i18n/index.js'
import { useTranslation } from 'react-i18next'
import { useEffect, useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { sessionEstablished } from '../../store/authSlice'
import { createSession } from '../../utility/session'
import { loginDestination } from '../../utility/roleRoutes'
import { useLoginMutation } from '../../store/api/authApi'
import { ROUTES } from '../../utility/constants'
import { buttonClass, inputClass } from '../../utility/styles'
import Icon from '../../components/common/Icon'
// Illustrative photo by Los Muertos Crew, licensed by Pexels.
// https://www.pexels.com/photo/a-man-consulting-to-a-doctor-8460124/
import doctorPhoto from '../../assets/auth/login-doctor.webp'
import './Login.css'

const textLink = 'inline-flex min-h-11 items-center rounded-control font-semibold text-primary-800 underline underline-offset-4 hover:text-primary-700'

function getLoginError(error) {
  const status = error.status === 'PARSING_ERROR' ? error.originalStatus : error.status
  if (error.status === 'TIMEOUT_ERROR') return messages.clinicStartupTimeout
  if (error.status === 'FETCH_ERROR') {
    return messages.weCouldntConnectPleaseCheckYourConnectionAnd
  }
  if (error.data?.requiresEmailConfirmation) {
    return messages.pleaseConfirmYourEmailBeforeSigningIn
  }
  if (status === 401) {
    return messages.invalidEmailOrPasswordOrYourAccountIs
  }
  if (status === 403) {
    return messages.thisAccountCannotSignInRightNowPlease
  }
  if (status === 429) {
    return messages.tooManyAttemptsPleaseWaitBeforeTryingAgain
  }
  return messages.weCouldntSignYouInRightNowPlease
}

function Login() {
  useTranslation()
  const location = useLocation()
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const session = useSelector((state) => state.auth)
  const [sessionError, setSessionError] = useState('')
  const [email, setEmail] = useState(location.state?.email ?? '')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [validation, setValidation] = useState({})
  const [login, { isLoading, error, reset }] = useLoginMutation()
  const [waitingForService, setWaitingForService] = useState(false)
  useEffect(() => {
    if (!isLoading) return
    const timer = window.setTimeout(() => setWaitingForService(true), 5000)
    return () => { window.clearTimeout(timer); setWaitingForService(false) }
  }, [isLoading])
  const serverFields = error?.status === 400 ? error.data?.errors : null
  const emailError = validation.email || serverFields?.Email?.[0] || serverFields?.email?.[0]
  const passwordError = validation.password || serverFields?.Password?.[0] || serverFields?.password?.[0]
  const needsConfirmation = error?.data?.requiresEmailConfirmation === true
  const formError = sessionError || (error && !emailError && !passwordError ? getLoginError(error) : '')

  function destination(role) {
    return loginDestination(role, location.state?.from)
  }

  function clearFeedback(field) {
    setValidation(previous => ({ ...previous, [field]: undefined }))
    setSessionError('')
    if (error) reset()
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (isLoading) return
    const fields = event.currentTarget.elements
    const submittedEmail = email.trim()
    const emailIssue = !submittedEmail ? messages.enterYourEmailAddress
      : fields.email.validity.typeMismatch || submittedEmail.length > 256 ? messages.enterAValidEmailAddress : ''
    const passwordIssue = !password.trim() ? messages.enterYourPassword : ''
    setValidation({ email: emailIssue, password: passwordIssue })
    setSessionError('')
    if (error) reset()
    if (emailIssue || passwordIssue) {
      fields[emailIssue ? 'email' : 'password'].focus()
      return
    }
    const result = await login({ email: submittedEmail, password })
    if (!result.error) {
      const nextSession = createSession(result.data)
      setPassword('')
      if (!nextSession) {
        setSessionError(
          messages.theServerReturnedAnInvalidSessionPleaseTry,
        )
        return
      }
      dispatch(sessionEstablished(nextSession))
      navigate(destination(nextSession.role), { replace: true })
    }
  }

  if (session.token) return <Navigate to={destination(session.role)} replace />

  return (
    <section
      aria-labelledby="login-heading"
      className="mx-auto grid max-w-5xl overflow-hidden rounded-panel border border-line bg-surface shadow-panel md:grid-cols-[minmax(0,1.03fr)_minmax(0,1fr)]"
    >
      <div className="min-w-0 px-5 py-6 sm:px-10 sm:py-9 lg:px-12 lg:py-10">
        <h1 id="login-heading" className="login-enter text-3xl sm:text-[2.75rem]">{t('signIn')}</h1>
        <div className="text-sm">
          {location.state?.emailConfirmed ? (
            <p role="status" className="mt-3 rounded-control bg-primary-50 px-4 py-3 text-primary-800">{t('yourEmailIsConfirmedYouCanNowSign')}</p>
          ) : null}
          {session.reason === 'expired' ? (
            <p role="status" className="mt-4 text-primary-800">{t('yourSessionHasEndedPleaseSignInAgain')}</p>
          ) : null}
          {session.reason === 'password-changed' ? (
            <p role="status" className="mt-4 text-primary-800">{t('yourPasswordWasChangedPleaseSignInWith')}</p>
          ) : null}
          {session.reason === 'signed-out' ? (
            <p role="status" className="mt-4 text-primary-800">{t('youHaveSignedOut')}</p>
          ) : null}
          {location.state?.logoutWarning ? (
            <p role="alert" className="mt-4 text-danger">{t('youSignedOutOnThisDeviceButWe')}</p>
          ) : null}
        </div>

        {isLoading && waitingForService && <p role="status" className="mt-4 rounded-control bg-primary-50 px-4 py-3 text-sm text-primary-800">{t('clinicStarting')}</p>}
        <form
          onSubmit={handleSubmit}
          aria-busy={isLoading}
          noValidate
          className="mt-6"
        >
          <fieldset disabled={isLoading} className="min-w-0 space-y-4">
            <legend className="sr-only">{t('signIn')}</legend>
            <div data-login-step="1" className="login-enter">
              <label
                htmlFor="login-email"
                className="mb-2 block text-sm font-semibold"
              >{t('emailAddress')}</label>
              <div className="relative">
                <Icon name="mail" className="pointer-events-none absolute inset-y-0 start-3 my-auto size-4 text-muted" />
                <input
                  id="login-email"
                  name="email"
                  type="email"
                  autoComplete="username"
                  autoCapitalize="none"
                  spellCheck={false}
                  required
                  maxLength={256}
                  value={email}
                  onChange={event => { setEmail(event.target.value); clearFeedback('email') }}
                  placeholder={t('exampleEmail')}
                  aria-invalid={Boolean(emailError)}
                  aria-describedby={emailError ? 'login-email-error' : undefined}
                  className={`${inputClass} ps-10 aria-invalid:border-danger`}
                />
              </div>
              {emailError ? <p id="login-email-error" role="alert" className="mt-1.5 text-sm text-danger">{translate(emailError)}</p> : null}
            </div>
            <div data-login-step="2" className="login-enter">
              <label
                htmlFor="login-password"
                className="mb-2 block text-sm font-semibold"
              >{t('password')}</label>
              <div className="relative">
                <Icon name="shield" className="pointer-events-none absolute inset-y-0 start-3 my-auto size-4 text-muted" />
                <input
                  id="login-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={event => { setPassword(event.target.value); clearFeedback('password') }}
                  aria-invalid={Boolean(passwordError)}
                  aria-describedby={passwordError ? 'login-password-error' : undefined}
                  className={`${inputClass} ps-10 pe-20 aria-invalid:border-danger`}
                />
                <button type="button" aria-controls="login-password" aria-label={translate(showPassword ? messages.hidePassword : messages.showPassword)} onClick={() => setShowPassword(value => !value)} className="clinic-button absolute inset-y-0.5 end-1 min-w-16 rounded-control px-3 text-sm font-semibold text-primary-800 hover:bg-primary-50">{translate(showPassword ? messages.hide : messages.show)}</button>
              </div>
              {passwordError ? <p id="login-password-error" role="alert" className="mt-1.5 text-sm text-danger">{translate(passwordError)}</p> : null}
              <div className="flex justify-end text-sm">
                <Link to={ROUTES.FORGOT_PASSWORD} state={{ email: email.trim() }} className={textLink}>{t('forgotYourPassword')}</Link>
              </div>
            </div>
            {formError ? (
              <div className="rounded-control border border-danger/30 bg-danger/5 px-4 py-3 text-sm text-danger">
                <p role="alert">{translate(formError)}</p>
                {needsConfirmation ? (
                  <Link to={ROUTES.CONFIRM_EMAIL} state={{ email: email.trim() }} className={textLink}>{t('enterConfirmationCode')}</Link>
                ) : null}
              </div>
            ) : null}
            <button
              type="submit"
              data-login-step="3"
              className={`login-enter login-submit ${buttonClass} min-h-12 w-full disabled:cursor-wait`}
            >
              {isLoading ? <Icon name="refresh" className="size-4 motion-safe:animate-spin" /> : null}
              {translate(isLoading ? messages.signingIn : messages.signIn)}
            </button>
          </fieldset>
        </form>
        <p role="status" className="sr-only">{translate(isLoading ? messages.checkingYourCredentials : '')}</p>

        <div data-login-step="3" className="login-enter mt-5 flex flex-wrap items-center justify-between gap-x-4 border-t border-line pt-2 text-sm">
          <Link to={ROUTES.REGISTER} className={textLink}>{t('createAnAccount')}</Link>
          {!needsConfirmation ? (
            <Link to={ROUTES.CONFIRM_EMAIL} state={{ email: email.trim() }} className={textLink}>{t('confirmYourEmail')}</Link>
          ) : null}
        </div>
      </div>

      <div className="relative h-36 overflow-hidden border-t border-line bg-primary-50 sm:h-48 md:h-auto md:border-t-0 md:border-s">
        <img
          src={doctorPhoto}
          alt={t('loginAlt')}
          className="login-photo absolute inset-0 size-full object-cover object-[50%_72%] md:max-lg:object-contain lg:object-[74%_50%]"
        />
      </div>
    </section>
  )
}

export default Login
