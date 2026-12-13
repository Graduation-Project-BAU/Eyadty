import { messages, t, translate, translateError } from '../../i18n/index.js'
import { useTranslation } from 'react-i18next'
import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useConfirmEmailMutation, useRequestEmailConfirmationMutation } from '../../store/api/authApi'
import { ROUTES } from '../../utility/constants'

function getConfirmationError(error, action) {
  const status = error.status === 'PARSING_ERROR' ? error.originalStatus : error.status
  if (status === 'FETCH_ERROR' || status === 'TIMEOUT_ERROR') {
    return messages.weCouldntConnectPleaseCheckYourConnectionAnd
  }
  if (status === 429) return messages.tooManyAttemptsPleaseWaitBeforeTryingAgain
  if (status === 400) {
    const serverMessages = Array.isArray(error.data)
      ? error.data.map(item => item.description)
      : Object.values(error.data?.errors ?? {}).flat()
    const validMessages = serverMessages.filter(message => typeof message === 'string' && message.length > 0)
    if (validMessages.length) return validMessages.map(translateError).join(' ')
    return action === 'confirm'
      ? messages.invalidOrExpiredCodeCheckTheSixDigits
      : messages.validEmail
  }
  return action === 'confirm'
    ? messages.weCouldntConfirmYourEmailRightNowPlease
    : messages.weCouldntRequestACodeRightNowPlease
}

function ConfirmEmail() {
  useTranslation()
  const location = useLocation()
  const emailRef = useRef(null)
  const [email, setEmail] = useState(location.state?.email ?? '')
  const [code, setCode] = useState('')
  const [cooldown, setCooldown] = useState(location.state?.codeSent ? 30 : 0)
  const [feedback, setFeedback] = useState(null)
  const [confirmedEmail, setConfirmedEmail] = useState('')
  const [confirmEmail, { isLoading: isConfirming }] = useConfirmEmailMutation()
  const [requestCode, { isLoading: isResending }] = useRequestEmailConfirmationMutation()
  const isBusy = isConfirming || isResending
  const inputClass = 'min-h-12 w-full min-w-0 rounded-control border border-control-border bg-surface px-4 py-3 text-ink placeholder:text-muted disabled:opacity-60'

  useEffect(() => {
    if (cooldown === 0) return
    const timer = window.setTimeout(() => setCooldown(previous => Math.max(0, previous - 1)), 1000)
    return () => window.clearTimeout(timer)
  }, [cooldown])

  async function handleConfirm(event) {
    event.preventDefault()
    if (isBusy) return
    if (!emailRef.current.reportValidity()) return
    setFeedback(null)
    const submittedEmail = email.trim()
    const result = await confirmEmail({ email: submittedEmail, code })
    if (result.error) {
      setFeedback({ type: 'error', message: getConfirmationError(result.error, 'confirm') })
      return
    }
    setCode('')
    setConfirmedEmail(submittedEmail)
  }

  async function handleResend(event) {
    event.preventDefault()
    if (isBusy || cooldown > 0) return
    setFeedback(null)
    const result = await requestCode(email.trim())
    if (result.error) {
      setFeedback({ type: 'error', message: getConfirmationError(result.error, 'resend') })
      return
    }
    setCode('')
    setCooldown(30)
    setFeedback({ type: 'success', message: messages.ifYourAccountIsEligibleAConfirmationCode })
  }

  function handleEmailChange(event) {
    setEmail(event.target.value)
    setCode('')
    setFeedback(null)
  }

  return (
    <section aria-labelledby="confirm-email-heading" className="mx-auto max-w-lg py-4 sm:py-8">
      <h1 id="confirm-email-heading">{t('confirmYourEmail')}</h1>
      {confirmedEmail ? (
        <div role="status" className="mt-8 rounded-panel border border-line bg-surface p-6 shadow-panel sm:p-8">
          <h2 className="text-xl">{t('emailConfirmed')}</h2>
          <p className="mt-3 break-words text-muted">{t('yourEmailAddress')} {translate(confirmedEmail)} {t('isConfirmedYouCanNowSignIn')}</p>
          <Link to={ROUTES.LOGIN} replace state={{ email: confirmedEmail, emailConfirmed: true }} className="mt-6 inline-flex min-h-12 w-full items-center justify-center rounded-control bg-action px-6 py-3 font-semibold text-on-action hover:bg-action-hover">{t('continueToSignIn')}</Link>
        </div>
      ) : (
        <>
          <p className="mt-4 text-lg text-muted">{t('enterTheSixDigitCodeFromYourEmail')}</p>
          <div aria-busy={isBusy} className="mt-8 rounded-panel border border-line bg-surface p-6 shadow-panel sm:p-8">
            <form id="request-confirmation-code" onSubmit={handleResend}>
              <label htmlFor="confirmation-email" className="mb-2 block text-sm font-semibold">{t('emailAddress')}</label>
              <input ref={emailRef} id="confirmation-email" name="email" type="email" autoComplete="email" autoCapitalize="none" spellCheck={false} required maxLength={256} disabled={isBusy} value={email} onChange={handleEmailChange} placeholder={t('exampleEmail')} className={inputClass} />
            </form>
            <form onSubmit={handleConfirm} className="mt-6">
              <fieldset disabled={isBusy} className="min-w-0 space-y-6">
                <legend className="sr-only">{t('emailConfirmation')}</legend>
                <div>
                  <label htmlFor="confirmation-code" className="mb-2 block text-sm font-semibold">{t('confirmationCode')}</label>
                  <input id="confirmation-code" name="code" type="text" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" minLength={6} maxLength={6} required value={code} onChange={event => { setCode(event.target.value); setFeedback(null) }} aria-describedby="confirmation-code-help" className={`${inputClass} tracking-widest`} />
                  <p id="confirmation-code-help" className="mt-2 text-sm text-muted">{t('useTheLatestSixDigitCodeCodesExpire')}</p>
                </div>
                <button type="submit" disabled={!email.trim()} className="min-h-12 w-full rounded-control bg-action px-6 py-3 font-semibold text-on-action transition-colors hover:bg-action-hover disabled:opacity-60">{translate(isConfirming ? messages.confirming : messages.confirmEmail)}</button>
              </fieldset>
            </form>
            <button form="request-confirmation-code" type="submit" disabled={isBusy || cooldown > 0} className="mt-4 min-h-12 w-full rounded-control border border-control-border px-4 py-3 font-semibold text-primary-800 hover:bg-primary-50 disabled:opacity-60">
              {translate(isResending ? messages.requestingCode : cooldown > 0 ? t('resendCodeInS', { value0: translate(cooldown) }) : messages.resendCode)}
            </button>
            {feedback ? <p role={feedback.type === 'error' ? 'alert' : 'status'} className={`mt-5 break-words text-sm ${feedback.type === 'error' ? 'text-danger' : 'text-primary-800'}`}>{translate(feedback.message)}</p> : null}
          </div>
        </>
      )}
      <p className="mt-6 text-center text-sm text-muted"><Link to={ROUTES.LOGIN} className="inline-flex min-h-11 items-center rounded-control font-semibold text-primary-800 underline underline-offset-4">{t('backToSignIn')}</Link></p>
    </section>
  )
}

export default ConfirmEmail
