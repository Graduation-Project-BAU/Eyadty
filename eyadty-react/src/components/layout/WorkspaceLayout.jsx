import { t, translate, messages } from '../../i18n/index.js'
import { useTranslation } from 'react-i18next'
import { NavLink, Outlet, Link } from 'react-router-dom'
import { workspaceNavigation } from '../../utility/navigation'
import Icon from '../common/Icon'

const icons = { Overview: 'home', Departments: 'grid', Doctors: 'user', Accounts: 'users', Appointments: 'calendar', Patients: 'users', 'My profile and hours': 'user', 'Account security': 'shield', [messages.adminRatingsTitle]: 'star' }

function WorkspaceLayout({ role, children }) {
  useTranslation()
  return (
    <div className="grid items-start gap-7 lg:grid-cols-[216px_minmax(0,1fr)] lg:gap-9">
      <aside className="min-w-0 rounded-panel border border-line bg-surface p-3 lg:sticky lg:top-28 lg:flex lg:min-h-[calc(100dvh-9rem)] lg:flex-col">
      <div className="hidden px-3 py-4 lg:block"><h2 className="text-lg">{t('clinicWorkspace')}</h2><p className="mt-1 text-sm text-muted">{translate(role === "Admin" ? messages.administration : messages.doctorWorkspace)}</p></div>
      <nav aria-label={t('navigation', { value0: translate(role) })} className="flex gap-1 overflow-x-auto lg:mt-4 lg:flex-col lg:overflow-visible">
        {workspaceNavigation[role].map(item => (
          <NavLink key={item.to} to={item.to} end={item.end} className={({ isActive }) => `flex min-h-12 shrink-0 items-center gap-3 whitespace-nowrap rounded-control px-3 py-3 text-sm font-medium transition-colors lg:whitespace-normal ${isActive ? 'bg-mint font-semibold text-primary-800' : 'text-muted hover:bg-primary-50 hover:text-primary-800'}`}><Icon name={icons[item.label] ?? 'grid'} />{translate(item.label)}</NavLink>
        ))}
      </nav>
      <Link to="/" className="mt-auto hidden min-h-11 items-center justify-center gap-2 rounded-control border border-line px-3 py-2 text-sm font-medium text-primary-800 hover:bg-primary-50 lg:flex"><Icon name="external" className="size-4" />{t('viewPublicSite')}</Link>
      </aside>
      <div className="min-w-0 lg:pt-3">{children ?? <Outlet />}</div>
    </div>
  )
}

export default WorkspaceLayout
