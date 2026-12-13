import { messages, t, translate } from '../../i18n/index.js'
import { useTranslation } from 'react-i18next'
import { NavLink } from 'react-router-dom'
import Icon from '../common/Icon'
const items = [
  [messages.overview, '/my-overview', 'home'], [messages.appointments, '/my-appointments', 'calendar'],
  [messages.visits, '/my-visits', 'clipboard'], [messages.prescriptions, '/my-prescriptions', 'medication'],
  [messages.myProfile, '/my-profile', 'user'], [messages.security, '/account/security', 'shield'],
]
export default function PatientNavigation() {
  useTranslation()
  return <nav aria-label={t('patientNavigation')} className="mb-8 overflow-x-auto rounded-panel border border-line bg-surface p-2">
    <div className="flex min-w-max gap-1 lg:min-w-0">
      {items.map(([label, to, icon]) => <NavLink key={to} to={to} className={({ isActive }) => `flex min-h-12 flex-1 items-center justify-center gap-2.5 whitespace-nowrap rounded-control px-4 py-3 text-sm font-medium transition-colors ${isActive ? 'bg-mint text-primary-800' : 'text-muted hover:bg-primary-50 hover:text-primary-800'}`}><Icon name={icon} className="size-5" />{translate(label)}</NavLink>)}
    </div>
  </nav>
}
