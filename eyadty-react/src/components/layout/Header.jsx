import { translate, messages, t } from '../../i18n/index.js'
import { useTranslation } from 'react-i18next'
import { useEffect, useRef } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { useSelector } from 'react-redux'
import SignOutButton from '../auth/SignOutButton'
import { publicNavigation, accountNavigation } from '../../utility/navigation'
import { ROUTES } from '../../utility/constants'
import Icon from '../common/Icon'
import ThemeToggle from './ThemeToggle'
import LanguageToggle from './LanguageToggle'

function navigationClass({ isActive }) {
  const base = 'flex min-h-11 items-center rounded-control px-4 py-2 text-sm font-medium transition-colors motion-reduce:transition-none'
  return base + (isActive ? ' bg-primary-50 text-primary-800' : ' text-muted hover:bg-primary-50 hover:text-primary-800')
}

function closeMenu(event) {
  const menu = event.currentTarget.closest('details')
  if (menu) menu.open = false
}

function handleMenuKeyDown(event) {
  if (event.key !== 'Escape') return
  event.preventDefault()
  event.currentTarget.open = false
  event.currentTarget.querySelector('summary')?.focus()
}

function closeOnBlur(event) {
  // Safari blurs the summary with no related target before a touched link receives its click.
  // Keep the menu open for that click; outside pointer presses are handled separately.
  if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) event.currentTarget.open = false
}

function NavigationLinks({ items, onClick }) {
  useTranslation()
  return items.map(item => <NavLink key={item.to} to={item.to} end={item.end} className={navigationClass} onClick={onClick}>{translate(item.label)}</NavLink>)
}

function Header() {
  useTranslation()
  const header = useRef(null)
  useEffect(() => {
    function closeOutsideMenus(event) {
      header.current?.querySelectorAll('details[open]').forEach(menu => {
        if (!menu.contains(event.target)) menu.open = false
      })
    }
    document.addEventListener('pointerdown', closeOutsideMenus, { capture: true, passive: true })
    return () => document.removeEventListener('pointerdown', closeOutsideMenus, true)
  }, [])
  const session = useSelector(state => state.auth)
  const location = useLocation()
  const isAuthenticated = Boolean(session.token)
  const accountLinks = accountNavigation[session.role] ?? []
  const accountLabel = session.role === "Patient" ? messages.myAccount : t('account', { value0: translate(session.role) })
  const accountActive = accountLinks.some(item => item.end ? location.pathname === item.to : location.pathname.startsWith(item.to))

  return (
    <header ref={header} className="sticky top-0 z-40 border-b border-line bg-surface">
      <a href="#main-content" className="sr-only rounded-control bg-action-hover px-4 py-3 text-on-action focus:not-sr-only focus:absolute focus:start-4 focus:top-4 focus:z-50">{t('skipToContent')}</a>
      <div className="mx-auto flex min-h-20 max-w-7xl items-center justify-between gap-2 px-5 min-[380px]:gap-4 sm:px-8">
        <Link to={ROUTES.HOME} aria-label={t('eyadtyHome')} className="shrink-0 rounded-control text-2xl font-bold tracking-tight text-primary-700 min-[380px]:text-3xl">{t('eyadty2')}</Link>

        <nav aria-label={t('mainNavigation')} className="hidden items-center gap-1 lg:flex">
          <NavigationLinks items={publicNavigation} />
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <LanguageToggle />
          <ThemeToggle />
          {isAuthenticated ? (
            <details className="group relative hidden lg:block" onKeyDown={handleMenuKeyDown} onBlur={closeOnBlur}>
              <summary className={`flex min-h-11 cursor-pointer list-none items-center gap-3 rounded-control border px-4 py-2 text-sm font-semibold text-primary-800 [&::-webkit-details-marker]:hidden ${accountActive ? 'border-primary-100 bg-primary-50' : 'border-control-border hover:bg-primary-50'}`}>
                <Icon name="user" />{translate(accountLabel)}
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className="size-4 group-open:rotate-180"><path d="m6 9 6 6 6-6" /></svg>
              </summary>
              <nav aria-label={t('accountNavigation')} className="absolute top-full end-0 mt-3 w-72 rounded-panel border border-line bg-surface p-3 shadow-panel">
                <p className="px-4 py-3 text-xs font-semibold tracking-wide text-muted">{t('account', { value0: translate(session.role) })}</p>
                <NavigationLinks items={accountLinks} onClick={closeMenu} />
                <div className="mt-3 border-t border-line pt-3"><SignOutButton onClick={closeMenu} className="flex min-h-11 w-full items-center rounded-control px-4 py-2 text-sm font-semibold text-muted hover:bg-primary-50 hover:text-primary-800 disabled:opacity-60" /></div>
              </nav>
            </details>
          ) : (
            <nav aria-label={t('accountNavigation')} className="hidden items-center gap-2 lg:flex">
              <NavLink to={ROUTES.LOGIN} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-control border border-line px-4 py-2 text-sm font-semibold text-ink hover:border-primary-700 hover:bg-primary-50"><Icon name="user" className="size-4" />{t('login')}</NavLink>
              <NavLink to={ROUTES.REGISTER} className="inline-flex min-h-11 items-center justify-center rounded-control bg-action px-5 py-2 text-sm font-semibold text-on-action hover:bg-action-hover">{t('register')}</NavLink>
            </nav>
          )}
          <details className="lg:hidden" onKeyDown={handleMenuKeyDown} onBlur={closeOnBlur}>
            <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 rounded-control border border-control-border px-3 py-2 text-sm font-semibold text-primary-800 hover:bg-primary-50 min-[380px]:px-4 [&::-webkit-details-marker]:hidden">
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" className="size-4"><path d="M4 6h16M4 12h16M4 18h16" /></svg><span className="sr-only min-[380px]:not-sr-only">{t('menu')}</span></summary>
            <nav aria-label={t('mobileNavigation')} className="absolute inset-x-0 top-full max-h-[calc(100dvh_-_5rem)] overflow-y-auto border-b border-line bg-surface px-5 py-4 shadow-panel">
              <div className="mx-auto grid max-w-7xl gap-1">
                <NavigationLinks items={publicNavigation} onClick={closeMenu} />
                <div className="mt-3 grid gap-1 border-t border-line pt-3">
                  {isAuthenticated ? <>
                    <p className="px-4 py-3 text-xs font-semibold tracking-wide text-muted">{t('account', { value0: translate(session.role) })}</p>
                    <NavigationLinks items={accountLinks} onClick={closeMenu} />
                    <div className="mt-3 border-t border-line pt-3"><SignOutButton onClick={closeMenu} className="flex min-h-11 w-full items-center rounded-control px-4 py-2 text-sm font-semibold text-muted hover:bg-primary-50 disabled:opacity-60" /></div>
                  </> : <>
                    <NavLink to={ROUTES.LOGIN} className={navigationClass} onClick={closeMenu}>{t('login')}</NavLink>
                    <NavLink to={ROUTES.REGISTER} onClick={closeMenu} className="mt-2 flex min-h-11 items-center justify-center rounded-control bg-action px-5 py-2 text-sm font-semibold text-on-action hover:bg-action-hover">{t('register')}</NavLink>
                  </>}
                </div>
              </div>
            </nav>
          </details>
        </div>
      </div>
    </header>
  )
}

export default Header
