import { NavLink } from 'react-router-dom'
import Icon from '../common/Icon'
const items = [
  ['Overview', '/my-overview', 'home'], ['Appointments', '/my-appointments', 'calendar'],
  ['Visits', '/my-visits', 'clipboard'], ['Prescriptions', '/my-prescriptions', 'medication'],
  ['My profile', '/my-profile', 'user'], ['Security', '/account/security', 'shield'],
]
export default function PatientNavigation() {
  return <nav aria-label="Patient navigation" className="mb-8 overflow-x-auto rounded-panel border border-line bg-surface p-2">
    <div className="flex min-w-max gap-1 lg:min-w-0">
      {items.map(([label, to, icon]) => <NavLink key={to} to={to} className={({ isActive }) => `flex min-h-12 flex-1 items-center justify-center gap-2.5 whitespace-nowrap rounded-control px-4 py-3 text-sm font-medium transition-colors ${isActive ? 'bg-mint text-primary-800' : 'text-muted hover:bg-primary-50 hover:text-primary-800'}`}><Icon name={icon} className="size-5" />{label}</NavLink>)}
    </div>
  </nav>
}
