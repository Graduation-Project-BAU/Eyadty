import { useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useRegisterMutation } from '../../store/api/authApi'
import { ROUTES } from '../../utility/constants'

function getRegisterErrors(error) {
  const status = error.status === 'PARSING_ERROR' ? error.originalStatus : error.status
  if (status === 409) return ['This email is already registered. Sign in or use another email.']
  if (status === 'FETCH_ERROR' || status === 'TIMEOUT_ERROR') {
    return ['We couldn’t connect. Please check your connection and try again.']
  }
  if (status === 400) {
    const messages = Array.isArray(error.data)
      ? error.data.map(item => item.description)
      : Object.values(error.data?.errors ?? {}).flat()
    const validMessages = messages.filter(message => typeof message === 'string' && message.length > 0)
    if (validMessages.length) return validMessages
    return ['Please check your details and try again.']
  }
  if (status === 429) return ['Too many attempts. Please wait before trying again.']
  return ['We couldn’t create your account right now. Please try again later.']
}

function Register() {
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
      setClientError('Passwords do not match.')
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
      <h1 id="register-heading">Create your account</h1>
      <p className="mt-4 text-lg text-muted">Register as a patient to start your care with Eyadty.</p>

        <form onSubmit={handleSubmit} aria-busy={isLoading} className="mt-8 rounded-panel border border-line bg-surface p-6 shadow-panel sm:p-8">
          <fieldset disabled={isLoading} className="min-w-0 space-y-6">
            <legend className="sr-only">Patient registration</legend>
            <div>
              <label htmlFor="register-full-name" className="mb-2 block text-sm font-semibold">Full name</label>
              <input id="register-full-name" name="fullName" type="text" autoComplete="name" required maxLength={150} pattern=".*\S.*" value={details.fullName} onChange={handleChange} className={inputClass} />
            </div>
            <div>
              <label htmlFor="register-email" className="mb-2 block text-sm font-semibold">Email address</label>
              <input id="register-email" name="email" type="email" autoComplete="email" autoCapitalize="none" spellCheck={false} required maxLength={256} value={details.email} onChange={handleChange} placeholder="you@example.com" className={inputClass} />
            </div>
            <div>
              <label htmlFor="register-birth-date" className="mb-2 block text-sm font-semibold">Date of birth</label>
              <input id="register-birth-date" name="dateOfBirth" type="date" autoComplete="bday" required max={maxDateOfBirth} value={details.dateOfBirth} onChange={handleChange} className={inputClass} />
            </div>
            <div>
              <label htmlFor="register-password" className="mb-2 block text-sm font-semibold">Password</label>
              <input id="register-password" name="password" type={showPasswords ? 'text' : 'password'} autoComplete="new-password" required minLength={6} aria-describedby="register-password-help" value={details.password} onChange={handleChange} className={inputClass} />
              <p id="register-password-help" className="mt-2 text-sm text-muted">Use at least 6 characters, with uppercase and lowercase letters, a number, and a symbol.</p>
            </div>
            <div>
              <label htmlFor="register-confirm-password" className="mb-2 block text-sm font-semibold">Confirm password</label>
              <input ref={confirmPasswordRef} id="register-confirm-password" name="confirmPassword" type={showPasswords ? 'text' : 'password'} autoComplete="new-password" required aria-invalid={Boolean(clientError)} aria-describedby={clientError ? 'register-client-error' : undefined} value={details.confirmPassword} onChange={handleChange} className={inputClass} />
            </div>
            <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm font-medium"><input type="checkbox" checked={showPasswords} onChange={event => setShowPasswords(event.target.checked)} aria-controls="register-password register-confirm-password" className="size-4" />Show passwords</label>
            <button type="submit" className="min-h-12 w-full rounded-control bg-primary-700 px-6 py-3 font-semibold text-white transition-colors hover:bg-primary-800 disabled:cursor-wait disabled:opacity-60">
              {isLoading ? 'Creating account…' : 'Create account'}
            </button>
          </fieldset>
          {isLoading ? <p role="status" className="mt-5 text-sm text-muted">Creating your patient account…</p> : null}
          {clientError ? <p id="register-client-error" role="alert" className="mt-5 text-sm text-danger">{clientError}</p> : null}
          {!clientError && error ? (
            <div role="alert" className="mt-5 rounded-control border border-danger p-4 text-sm break-words text-danger">
              <ul className="list-disc space-y-1 pl-4">
                {getRegisterErrors(error).map((message, index) => <li key={index}>{message}</li>)}
              </ul>
            </div>
          ) : null}
        </form>
      <p className="mt-6 text-center text-sm text-muted">
        Already have an account?{' '}
        <Link to={ROUTES.LOGIN} className="inline-flex min-h-11 items-center rounded-control font-semibold text-primary-800 underline underline-offset-4">Sign in</Link>
      </p>
    </section>
  )
}

export default Register
