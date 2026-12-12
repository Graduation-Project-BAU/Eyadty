export function roleHome(role) {
  return role === 'Admin' ? '/admin/departments' : role === 'Doctor' ? '/doctor' : '/my-overview'
}
export function loginDestination(role, from) {
  if (typeof from !== 'string' || !from.startsWith('/') || from.startsWith('//') || from.includes('\\')) return roleHome(role)
  const path = from.split(/[?#]/)[0]
  if (path === '/account/security') return from
  if (role === 'Patient' && (/^\/my-(?:overview|profile|appointments|visits|prescriptions)(?:\/|$)/.test(path) || /^\/doctors\/[1-9]\d*$/.test(path))) return from
  if (role === 'Doctor' && (path === '/doctor' || path.startsWith('/doctor/'))) return from
  if (role === 'Admin' && path.startsWith('/admin/')) return from
  return roleHome(role)
}
