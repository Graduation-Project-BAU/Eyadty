import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useLoginMutation } from '../../store/api/authApi'
import { ROUTES } from '../../utility/constants'

function getLoginError(error) {
  if (error.status === 'FETCH_ERROR' || error.status === 'TIMEOUT_ERROR') {
    return 'We couldn’t connect. Please check your connection and try again.'
  }
  if (error.data?.requiresEmailConfirmation) {
    return 'Please confirm your email before signing in.'
  }
  if (error.status === 401) {
    return 'Invalid email or password, or your account is temporarily unavailable.'
  }
  if (error.status === 403) {
    return 'This account cannot sign in right now. Please contact the clinic if the problem continues.'
  }
  if (error.status === 429) {
    return 'Too many attempts. Please wait before trying again.'
  }
  return 'We couldn’t sign you in right now. Please try again later.'
}

function Login() {
  const location = useLocation()
  const [email, setEmail] = useState(location.state?.email ?? '')
  const [password, setPassword] = useState('')
  const [login, { isLoading, isSuccess, error }] = useLoginMutation()

  async function handleSubmit(event) {
    event.preventDefault()
    if (isLoading) return

    const result = await login({ email: email.trim(), password })
    if (!result.error) setPassword('')
  }

  return (
    <section aria-labelledby="login-heading" className="mx-auto max-w-lg py-4 sm:py-8">
      <div className="mb-8">
        <h1 id="login-heading">Welcome back</h1>
        <p className="mt-4 text-lg text-muted">Sign in to your Eyadty account.</p>
        {location.state?.emailConfirmed ? <p role="status" className="mt-4 text-primary-800">Your email is confirmed. You can now sign in.</p> : null}
      </div>

      <form onSubmit={handleSubmit} aria-busy={isLoading} className="rounded-panel border border-line bg-surface p-6 shadow-panel sm:p-8">
        <fieldset disabled={isLoading} className="min-w-0 space-y-6">
          <legend className="sr-only">Sign in</legend>
          <div>
            <label htmlFor="login-email" className="mb-2 block text-sm font-semibold">Email address</label>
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
              onChange={event => setEmail(event.target.value)}
              placeholder="you@example.com"
              className="min-h-12 w-full min-w-0 rounded-control border border-control-border bg-surface px-4 py-3 text-ink placeholder:text-muted disabled:opacity-60"
            />
          </div>
          <div>
            <label htmlFor="login-password" className="mb-2 block text-sm font-semibold">Password</label>
            <input
              id="login-password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={event => setPassword(event.target.value)}
              className="min-h-12 w-full min-w-0 rounded-control border border-control-border bg-surface px-4 py-3 text-ink disabled:opacity-60"
            />
          </div>
          <button type="submit" className="min-h-12 w-full rounded-control bg-primary-700 px-6 py-3 font-semibold text-white transition-colors hover:bg-primary-800 disabled:cursor-wait disabled:opacity-60">
            {isLoading ? 'Signing in…' : 'Sign in'}
          </button>
        </fieldset>

        {isLoading ? <p role="status" className="mt-5 text-sm text-muted">Checking your credentials…</p> : null}
        {error ? <p role="alert" className="mt-5 rounded-control border border-danger p-4 text-sm text-danger">{getLoginError(error)}</p> : null}
        {isSuccess ? <p role="status" className="mt-5 rounded-control bg-primary-50 p-4 text-sm font-medium text-primary-800">Sign-in successful.</p> : null}
      </form>
      <p className="mt-6 text-center text-sm text-muted">
        {error?.data?.requiresEmailConfirmation ? 'Confirm your email to continue. ' : 'Still need to confirm your email? '}
        <Link to={ROUTES.CONFIRM_EMAIL} state={{ email: email.trim() }} className="inline-flex min-h-11 items-center rounded-control font-semibold text-primary-800 underline underline-offset-4">Enter confirmation code</Link>
      </p>
    </section>
  )
}

export default Login
