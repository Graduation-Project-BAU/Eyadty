import { Link, NavLink } from 'react-router-dom'
import { useSelector } from 'react-redux'
import SignOutButton from '../auth/SignOutButton'
import { roleHome } from '../../utility/roleRoutes'
import { ROUTES } from '../../utility/constants'

const navigation = [
  { label: 'Home', to: ROUTES.HOME },
  { label: 'Departments', to: ROUTES.DEPARTMENTS },
  { label: 'Doctors', to: ROUTES.DOCTORS },
  { label: 'My appointments', to: ROUTES.MY_APPOINTMENTS },
  { label: 'My visits', to: ROUTES.MY_VISITS },
  { label: 'My prescriptions', to: ROUTES.MY_PRESCRIPTIONS },
  { label: 'My profile', to: ROUTES.MY_PROFILE },
]

function navigationClass({ isActive }) {
  const base =
    'flex min-h-11 items-center rounded-control px-4 py-2 text-sm font-medium transition-colors motion-reduce:transition-none'
  return isActive
    ? base + ' bg-primary-50 text-primary-800'
    : base + ' text-muted hover:bg-primary-50 hover:text-primary-800'
}

function closeMobileMenu(event) {
  const menu = event.currentTarget.closest('details')
  if (menu) menu.open = false
}

function handleMenuKeyDown(event) {
  if (event.key === 'Escape') {
    event.currentTarget.open = false
    event.currentTarget.querySelector('summary').focus()
  }
}

function Header() {
  const session = useSelector((state) => state.auth)
  const isAuthenticated = Boolean(session.token)
  const visibleNavigation = navigation.filter(
    (item) =>
      !item.to.startsWith('/my-') ||
      (isAuthenticated && session.role === 'Patient'),
  )
  if (isAuthenticated && session.role !== 'Patient')
    visibleNavigation.push({
      label: `${session.role} workspace`,
      to: roleHome(session.role),
    })
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-surface">
      <a
        href="#main-content"
        className="sr-only rounded-control bg-primary-800 px-4 py-3 text-white focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50"
      >
        Skip to content
      </a>

      <div className="mx-auto flex min-h-20 max-w-7xl items-center justify-between gap-6 px-5 sm:px-8">
        <Link
          to={ROUTES.HOME}
          aria-label="Eyadty home"
          className="rounded-control text-2xl font-semibold tracking-tight text-primary-800"
        >
          Eyadty<span className="text-primary-600">.</span>
        </Link>

        <nav
          aria-label="Main navigation"
          className="hidden items-center gap-1 xl:flex"
        >
          {visibleNavigation.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === ROUTES.HOME}
              className={navigationClass}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <nav
          aria-label="Account navigation"
          className="hidden items-center gap-2 xl:flex"
        >
          {isAuthenticated ? (
            <>
              <span className="px-2 text-sm text-muted">
                {session.role} account
              </span>
              <SignOutButton className="min-h-11 rounded-control border border-control-border px-4 py-2 text-sm font-semibold text-primary-800 hover:bg-primary-50 disabled:opacity-60" />
            </>
          ) : (
            <>
              <NavLink to={ROUTES.LOGIN} className={navigationClass}>
                Login
              </NavLink>
              <NavLink
                to={ROUTES.REGISTER}
                className="flex min-h-11 items-center rounded-control bg-primary-700 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-primary-800 motion-reduce:transition-none"
              >
                Register
              </NavLink>
            </>
          )}
        </nav>

        <details className="xl:hidden" onKeyDown={handleMenuKeyDown}>
          <summary className="flex min-h-11 cursor-pointer list-none items-center rounded-control border border-control-border px-4 py-2 text-sm font-semibold text-primary-800 hover:bg-primary-50 [&::-webkit-details-marker]:hidden">
            Menu
          </summary>
          <nav
            aria-label="Mobile navigation"
            className="absolute inset-x-0 top-full max-h-[calc(100dvh-5rem)] overflow-y-auto border-b border-line bg-surface px-5 py-4 shadow-panel"
          >
            <div className="mx-auto grid max-w-7xl gap-1">
              {visibleNavigation.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === ROUTES.HOME}
                  className={navigationClass}
                  onClick={closeMobileMenu}
                >
                  {item.label}
                </NavLink>
              ))}
              <div className="mt-3 grid gap-2 border-t border-line pt-4">
                {isAuthenticated ? (
                  <>
                    <span className="px-4 py-2 text-sm text-muted">
                      {session.role} account
                    </span>
                    <SignOutButton
                      onClick={closeMobileMenu}
                      className="min-h-11 rounded-control border border-control-border px-4 py-2 text-sm font-semibold text-primary-800 hover:bg-primary-50 disabled:opacity-60"
                    />
                  </>
                ) : (
                  <>
                    <NavLink
                      to={ROUTES.LOGIN}
                      className={navigationClass}
                      onClick={closeMobileMenu}
                    >
                      Login
                    </NavLink>
                    <NavLink
                      to={ROUTES.REGISTER}
                      onClick={closeMobileMenu}
                      className="flex min-h-11 items-center justify-center rounded-control bg-primary-700 px-5 py-2 text-sm font-semibold text-white hover:bg-primary-800"
                    >
                      Register
                    </NavLink>
                  </>
                )}
              </div>
            </div>
          </nav>
        </details>
      </div>
    </header>
  )
}

export default Header
