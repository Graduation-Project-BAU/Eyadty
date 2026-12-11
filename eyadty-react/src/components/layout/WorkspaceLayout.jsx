import { NavLink, Outlet } from 'react-router-dom'
import { workspaceNavigation } from '../../utility/navigation'

function WorkspaceLayout({ role }) {
  return (
    <>
      <nav aria-label={`${role} navigation`} className="mb-10 flex flex-wrap gap-3 border-b border-line pb-6">
        {workspaceNavigation[role].map(item => (
          <NavLink key={item.to} to={item.to} end={item.end} className={({ isActive }) => `inline-flex min-h-11 items-center rounded-control px-4 py-2 text-sm font-semibold ${isActive ? 'bg-primary-700 text-white' : 'bg-primary-50 text-primary-800 hover:bg-mint'}`}>{item.label}</NavLink>
        ))}
      </nav>
      <Outlet />
    </>
  )
}

export default WorkspaceLayout
