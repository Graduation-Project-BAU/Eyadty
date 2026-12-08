import { NavLink, Outlet } from 'react-router-dom'
const links = {
  Doctor: [
    ['Appointments', '/doctor'],
    ['Patients', '/doctor/patients'],
    ['My profile and hours', '/doctor/profile'],
  ],
  Admin: [
    ['Departments', '/admin/departments'],
    ['Doctors', '/admin/doctors'],
    ['Accounts', '/admin/users'],
    ['Appointments', '/admin/appointments'],
    ['Account security', '/account/security'],
  ],
}
function WorkspaceLayout({ role }) {
  return (
    <>
      <nav
        aria-label={`${role} navigation`}
        className="mb-10 flex flex-wrap gap-3 border-b border-line pb-6"
      >
        {links[role].map(([label, to]) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/doctor'}
            className={({ isActive }) =>
              `inline-flex min-h-11 items-center rounded-control px-4 py-2 font-semibold ${isActive ? 'bg-primary-700 text-white' : 'bg-primary-50 text-primary-800'}`
            }
          >
            {label}
          </NavLink>
        ))}
      </nav>
      <Outlet />
    </>
  )
}
export default WorkspaceLayout
