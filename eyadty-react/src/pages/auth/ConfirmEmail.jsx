import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useConfirmEmailMutation, useRequestEmailConfirmationMutation } from '../../store/api/authApi'
import { ROUTES } from '../../utility/constants'

function getConfirmationError(error, action) {
  const status = error.status === 'PARSING_ERROR' ? error.originalStatus : error.status
  if (status === 'FETCH_ERROR' || status === 'TIMEOUT_ERROR') {
    return 'We couldn’t connect. Please check your connection and try again.'
  }
  if (status === 429) return 'Too many attempts. Please wait before trying again.'
  if (status === 400) {
    const messages = Array.isArray(error.data)
      ? error.data.map(item => item.description)
      : Object.values(error.data?.errors ?? {}).flat()
    const validMessages = messages.filter(message => typeof message === 'string' && message.length > 0)
    if (validMessages.length) return validMessages.join(' ')
    return action === 'confirm'
      ? 'Invalid or expired code. Check the six digits or request a new code.'
      : 'Please enter a valid email address.'
  }
  return action === 'confirm'
    ? 'We couldn’t confirm your email right now. Please try again later.'
    : 'We couldn’t request a code right now. Please try again later.'
}

function ConfirmEmail() {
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
    setFeedback({ type: 'success', message: 'If your account is eligible, a confirmation code will be sent. Check your inbox and spam folder, and use the latest code.' })
  }

  function handleEmailChange(event) {
    setEmail(event.target.value)
    setCode('')
    setFeedback(null)
  }

  return (
    <section aria-labelledby="confirm-email-heading" className="mx-auto max-w-lg py-4 sm:py-8">
      <h1 id="confirm-email-heading">Confirm your email</h1>
      {confirmedEmail ? (
        <div role="status" className="mt-8 rounded-panel border border-line bg-surface p-6 shadow-panel sm:p-8">
          <h2 className="text-xl">Email confirmed</h2>
          <p className="mt-3 break-words text-muted">Your email address {confirmedEmail} is confirmed. You can now sign in.</p>
          <Link to={ROUTES.LOGIN} replace state={{ email: confirmedEmail, emailConfirmed: true }} className="mt-6 inline-flex min-h-12 w-full items-center justify-center rounded-control bg-primary-700 px-6 py-3 font-semibold text-white hover:bg-primary-800">Continue to sign in</Link>
        </div>
      ) : (
        <>
          <p className="mt-4 text-lg text-muted">Enter the six-digit code from your email to finish setting up your account.</p>
          <div aria-busy={isBusy} className="mt-8 rounded-panel border border-line bg-surface p-6 shadow-panel sm:p-8">
            <form id="request-confirmation-code" onSubmit={handleResend}>
              <label htmlFor="confirmation-email" className="mb-2 block text-sm font-semibold">Email address</label>
              <input ref={emailRef} id="confirmation-email" name="email" type="email" autoComplete="email" autoCapitalize="none" spellCheck={false} required maxLength={256} disabled={isBusy} value={email} onChange={handleEmailChange} placeholder="you@example.com" className={inputClass} />
            </form>
            <form onSubmit={handleConfirm} className="mt-6">
              <fieldset disabled={isBusy} className="min-w-0 space-y-6">
                <legend className="sr-only">Email confirmation</legend>
                <div>
                  <label htmlFor="confirmation-code" className="mb-2 block text-sm font-semibold">Confirmation code</label>
                  <input id="confirmation-code" name="code" type="text" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" minLength={6} maxLength={6} required value={code} onChange={event => { setCode(event.target.value); setFeedback(null) }} aria-describedby="confirmation-code-help" className={`${inputClass} tracking-widest`} />
                  <p id="confirmation-code-help" className="mt-2 text-sm text-muted">Use the latest six-digit code. Codes expire after 10 minutes. Check your spam folder if it hasn’t arrived.</p>
                </div>
                <button type="submit" disabled={!email.trim()} className="min-h-12 w-full rounded-control bg-primary-700 px-6 py-3 font-semibold text-white transition-colors hover:bg-primary-800 disabled:opacity-60">{isConfirming ? 'Confirming…' : 'Confirm email'}</button>
              </fieldset>
            </form>
            <button form="request-confirmation-code" type="submit" disabled={isBusy || cooldown > 0} className="mt-4 min-h-12 w-full rounded-control border border-control-border px-4 py-3 font-semibold text-primary-800 hover:bg-primary-50 disabled:opacity-60">
              {isResending ? 'Requesting code…' : cooldown > 0 ? `Resend code in ${cooldown}s` : 'Resend code'}
            </button>
            {feedback ? <p role={feedback.type === 'error' ? 'alert' : 'status'} className={`mt-5 break-words text-sm ${feedback.type === 'error' ? 'text-danger' : 'text-primary-800'}`}>{feedback.message}</p> : null}
          </div>
        </>
      )}
      <p className="mt-6 text-center text-sm text-muted"><Link to={ROUTES.LOGIN} className="inline-flex min-h-11 items-center rounded-control font-semibold text-primary-800 underline underline-offset-4">Back to sign in</Link></p>
    </section>
  )
}

export default ConfirmEmail
