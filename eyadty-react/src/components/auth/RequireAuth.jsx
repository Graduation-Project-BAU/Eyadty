import { translate, t } from '../../i18n/index.js'
import { useTranslation } from 'react-i18next'
import { useSelector } from 'react-redux'
import { Link, Navigate, Outlet, useLocation } from 'react-router-dom'
import { ROUTES } from '../../utility/constants'

function RequireAuth({ role }) {
  useTranslation()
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
        <h1 id="access-heading">{t('roleRequired', { role: translate(role) })}</h1>
        <p className="mt-4 text-muted">{t('roleAccessDescription', { required: translate(role), actual: translate(session.role) })}</p>
        <Link
          to={ROUTES.HOME}
          className="mt-6 inline-flex min-h-11 items-center font-semibold text-primary-800 underline"
        >{t('backToHome')}</Link>
      </section>
    )
  }

  return <Outlet key={session.sessionId} />
}

export default RequireAuth
