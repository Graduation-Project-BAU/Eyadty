import DateInput from '../../components/common/DateInput'
import { messages, t, translate, translateError } from '../../i18n/index.js'
import { useTranslation } from 'react-i18next'
import { useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useRegisterMutation } from '../../store/api/authApi'
import { ROUTES } from '../../utility/constants'

function getRegisterErrors(error) {
  const status = error.status === 'PARSING_ERROR' ? error.originalStatus : error.status
  if (status === 409) return [messages.thisEmailIsAlreadyRegisteredSignInOr]
  if (status === 'FETCH_ERROR' || status === 'TIMEOUT_ERROR') {
    return [messages.weCouldntConnectPleaseCheckYourConnectionAnd]
  }
  if (status === 400) {
    const serverMessages = Array.isArray(error.data)
      ? error.data.map(item => item.description)
      : Object.values(error.data?.errors ?? {}).flat()
    const validMessages = serverMessages.filter(message => typeof message === 'string' && message.length > 0)
    if (validMessages.length) return validMessages.map(translateError)
    return [messages.pleaseCheckYourDetailsAndTryAgain]
  }
  if (status === 429) return [messages.tooManyAttemptsPleaseWaitBeforeTryingAgain]
  return [messages.weCouldntCreateYourAccountRightNowPlease]
}

function Register() {
  useTranslation()
  const navigate = useNavigate()
  const [details, setDetails] = useState({ fullName: '', email: '', dateOfBirth: '', password: '', confirmPassword: '' })
  const [clientError, setClientError] = useState('')
  const [showPasswords, setShowPasswords] = useState(false)
  const confirmPasswordRef = useRef(null)
  const [register, { isLoading, error }] = useRegisterMutation()
  const [maxDateOfBirth] = useState(() => {
    const today = new Date()
    return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`
  })
  const inputClass = 'min-h-12 w-full min-w-0 rounded-control border border-control-border bg-surface px-4 py-3 text-ink placeholder:text-muted disabled:opacity-60'

  function handleChange(event) {
    setDetails(previous => ({ ...previous, [event.target.name]: event.target.value }))
    setClientError('')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (isLoading) return
    if (details.password !== details.confirmPassword) {
      setClientError(messages.passwordsDoNotMatch)
      confirmPasswordRef.current.focus()
      return
    }
    setClientError('')
    const result = await register({
      fullName: details.fullName.trim(),
      email: details.email.trim(),
      dateOfBirth: details.dateOfBirth,
      password: details.password,
    })
    if (!result.error) {
      setDetails(previous => ({ ...previous, password: '', confirmPassword: '' }))
      navigate(ROUTES.CONFIRM_EMAIL, {
        replace: true,
        state: { email: details.email.trim(), codeSent: true },
      })
    }
  }

  return (
    <section aria-labelledby="register-heading" className="mx-auto max-w-lg py-4 sm:py-8">
      <h1 id="register-heading">{t('createYourAccount')}</h1>
      <p className="mt-4 text-lg text-muted">{t('registerAsAPatientToStartYourCare')}</p>

        <form onSubmit={handleSubmit} aria-busy={isLoading} className="mt-8 rounded-panel border border-line bg-surface p-6 shadow-panel sm:p-8">
          <fieldset disabled={isLoading} className="min-w-0 space-y-6">
            <legend className="sr-only">{t('patientRegistration')}</legend>
            <div>
              <label htmlFor="register-full-name" className="mb-2 block text-sm font-semibold">{t('fullName')}</label>
              <input id="register-full-name" name="fullName" type="text" autoComplete="name" required maxLength={150} pattern=".*\S.*" value={details.fullName} onChange={handleChange} className={inputClass} />
            </div>
            <div>
              <label htmlFor="register-email" className="mb-2 block text-sm font-semibold">{t('emailAddress')}</label>
              <input id="register-email" name="email" type="email" autoComplete="email" autoCapitalize="none" spellCheck={false} required maxLength={256} value={details.email} onChange={handleChange} placeholder={t('exampleEmail')} className={inputClass} />
            </div>
            <div>
              <label htmlFor="register-birth-date" className="mb-2 block text-sm font-semibold">{t('dateOfBirth')}</label>
              <DateInput id="register-birth-date" name="dateOfBirth" autoComplete="bday" required max={maxDateOfBirth} value={details.dateOfBirth} onChange={handleChange} className={inputClass} />
            </div>
            <div>
              <label htmlFor="register-password" className="mb-2 block text-sm font-semibold">{t('password')}</label>
              <input id="register-password" name="password" type={showPasswords ? 'text' : 'password'} autoComplete="new-password" required minLength={6} aria-describedby="register-password-help" value={details.password} onChange={handleChange} className={inputClass} />
              <p id="register-password-help" className="mt-2 text-sm text-muted">{t('useAtLeast6CharactersWithUppercaseAnd')}</p>
            </div>
            <div>
              <label htmlFor="register-confirm-password" className="mb-2 block text-sm font-semibold">{t('confirmPassword')}</label>
              <input ref={confirmPasswordRef} id="register-confirm-password" name="confirmPassword" type={showPasswords ? 'text' : 'password'} autoComplete="new-password" required aria-invalid={Boolean(clientError)} aria-describedby={clientError ? 'register-client-error' : undefined} value={details.confirmPassword} onChange={handleChange} className={inputClass} />
            </div>
            <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm font-medium"><input type="checkbox" checked={showPasswords} onChange={event => setShowPasswords(event.target.checked)} aria-controls="register-password register-confirm-password" className="size-4" />{t('showPasswords')}</label>
            <button type="submit" className="min-h-12 w-full rounded-control bg-action px-6 py-3 font-semibold text-on-action transition-colors hover:bg-action-hover disabled:cursor-wait disabled:opacity-60">
              {translate(isLoading ? messages.creatingAccount : messages.createAccount)}
            </button>
          </fieldset>
          {isLoading ? <p role="status" className="mt-5 text-sm text-muted">{t('creatingYourPatientAccount')}</p> : null}
          {clientError ? <p id="register-client-error" role="alert" className="mt-5 text-sm text-danger">{translate(clientError)}</p> : null}
          {!clientError && error ? (
            <div role="alert" className="mt-5 rounded-control border border-danger p-4 text-sm break-words text-danger">
              <ul className="list-disc space-y-1 ps-4">
                {getRegisterErrors(error).map((message, index) => <li key={index}>{translate(message)}</li>)}
              </ul>
            </div>
          ) : null}
        </form>
      <p className="mt-6 text-center text-sm text-muted">{t('alreadyHaveAnAccount')}{translate(' ')}
        <Link to={ROUTES.LOGIN} className="inline-flex min-h-11 items-center rounded-control font-semibold text-primary-800 underline underline-offset-4">{t('signIn')}</Link>
      </p>
    </section>
  )
}

export default Register
