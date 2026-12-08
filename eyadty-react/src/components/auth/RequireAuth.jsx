import { useSelector } from 'react-redux'
import { Link, Navigate, Outlet, useLocation } from 'react-router-dom'
import { ROUTES } from '../../utility/constants'

function RequireAuth({ role }) {
  const session = useSelector((state) => state.auth)
  const location = useLocation()

  if (!session.token) {
    return (
      <Navigate
        to={ROUTES.LOGIN}
        replace
        state={{ from: location.pathname + location.search }}
      />
    )
  }
  if (role && session.role !== role) {
    return (
      <section aria-labelledby="access-heading" className="mx-auto max-w-xl">
        <h1 id="access-heading">{role} account required</h1>
        <p className="mt-4 text-muted">
          This page is available to {role} accounts. You are signed in as{' '}
          {session.role}.
        </p>
        <Link
          to={ROUTES.HOME}
          className="mt-6 inline-flex min-h-11 items-center font-semibold text-primary-800 underline"
        >
          Back to home
        </Link>
      </section>
    )
  }

  return <Outlet key={session.sessionId} />
}

export default RequireAuth
