import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useGetAdminUsersQuery } from '../../store/api/adminApi'
import Page from '../../components/common/Page'
import QueryState from '../../components/common/QueryState'
import Pagination from '../../components/common/Pagination'
import Icon from '../../components/common/Icon'
import { initials } from '../../utility/clinic'
import { panelClass, inputClass, secondaryClass } from '../../utility/styles'
function AdminUsers() {
  const location = useLocation()
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [role, setRole] = useState('')
  const [status, setStatus] = useState('')
  const query = useGetAdminUsersQuery(page)
  const users = (query.currentData?.items ?? []).filter(user =>
    (!role || user.roles.includes(role)) &&
    (!status || user.isActive === (status === 'active')) &&
    `${user.fullName} ${user.email ?? ''} ${user.phoneNumber ?? ''}`.toLowerCase().includes(search.trim().toLowerCase()),
  )
  const filtered = Boolean(search || role || status)
  return (
    <Page
      title="Manage accounts"
      description="Account identity, roles, and activation status."
      actions={
        <button
          className={secondaryClass}
          disabled={query.isFetching}
          onClick={query.refetch}
        >
          <Icon name="refresh" className={`size-4 ${query.isFetching ? 'motion-safe:animate-spin' : ''}`} />Refresh
        </button>
      }
    >
      {location.state?.deletedAccount ? <p role="status" className="mb-5 text-primary-800">{location.state.deletedAccount}</p> : null}
      <div className={`${panelClass} grid items-end gap-4 md:grid-cols-[1.5fr_1fr_1fr]`}>
        <label><span className="mb-2 block text-sm font-semibold">Search this page</span><input type="search" value={search} onChange={event => setSearch(event.target.value)} placeholder="Name, email, or phone" className={inputClass} /></label>
        <label><span className="mb-2 block text-sm font-semibold">Role</span><select value={role} onChange={event => setRole(event.target.value)} className={inputClass}><option value="">All roles</option>{['Patient', 'Doctor', 'Admin'].map(item => <option key={item} value={item}>{item}</option>)}</select></label>
        <label><span className="mb-2 block text-sm font-semibold">Status</span><select value={status} onChange={event => setStatus(event.target.value)} className={inputClass}><option value="">All statuses</option><option value="active">Active</option><option value="disabled">Disabled</option></select></label>
      </div>
      <div className="my-5 flex flex-wrap items-center justify-between gap-3"><p className="flex items-center gap-2 text-sm text-muted"><Icon name="info" className="size-4" />Filters apply to the current page.</p>{filtered ? <button type="button" className={secondaryClass} onClick={() => { setSearch(''); setRole(''); setStatus('') }}>Clear filters</button> : null}</div>
      <QueryState
        query={query}
        empty={!users.length}
        emptyMessage={filtered ? 'No accounts on this page match these filters. Clear the filters or try another page.' : 'No accounts found.'}
      />
      <div className="space-y-4 md:hidden">
        {!query.error &&
          users.map((user) => (
            <article key={user.id} className={panelClass}>
              <div className="flex items-center gap-3"><span aria-hidden="true" className="clinic-avatar">{initials(user.fullName)}</span><h2 className="break-words text-xl font-semibold">{user.fullName}</h2></div>
              <p className="mt-2 break-words">{user.email}</p>
              <p className="mt-3 text-sm text-muted">
                {user.roles.join(', ')} ·{' '}
                {user.isActive ? 'Active' : 'Disabled'} · Email{' '}
                {user.emailConfirmed ? 'confirmed' : 'not confirmed'}
              </p>
              <Link
                to={`/admin/users/${encodeURIComponent(user.id)}`}
                className={`${secondaryClass} mt-4`}
              >
                View account
              </Link>
            </article>
          ))}
      </div>
      {users.length && !query.error ? <div className="hidden overflow-x-auto rounded-panel border border-line bg-surface md:block">
        <table className="clinic-table"><caption className="sr-only">Accounts on the current page</caption><thead><tr>{['Account', 'Roles', 'Status', 'Email', 'Action'].map(label => <th key={label} scope="col">{label}</th>)}</tr></thead><tbody>
          {users.map(user => <tr key={user.id}>
            <td><div className="flex items-center gap-3"><span aria-hidden="true" className="clinic-avatar">{initials(user.fullName)}</span><div className="min-w-0"><p className="font-semibold">{user.fullName}</p><p className="mt-1 max-w-64 break-words text-xs text-muted">{user.email || 'No email'}</p></div></div></td>
            <td><div className="flex flex-wrap gap-1">{user.roles.map(item => <span key={item} className="clinic-tag">{item}</span>)}</div></td>
            <td><span className={`clinic-tag ${user.isActive ? 'bg-mint text-primary-800' : 'bg-neutral-surface text-neutral-ink'}`}>{user.isActive ? 'Active' : 'Disabled'}</span></td>
            <td><span className={`clinic-tag ${user.emailConfirmed ? '' : 'bg-warning-surface text-warning-ink'}`}>{user.emailConfirmed ? 'Confirmed' : 'Pending'}</span></td>
            <td><Link to={`/admin/users/${encodeURIComponent(user.id)}`} aria-label={`View account for ${user.fullName}`} className="inline-flex min-h-11 items-center gap-2 whitespace-nowrap font-semibold text-primary-700 hover:underline">View account<Icon name="arrow" className="size-4" /></Link></td>
          </tr>)}
        </tbody></table>
      </div> : null}
      {query.currentData && !query.error ? (
        <Pagination
          page={page}
          totalCount={query.currentData.totalCount}
          onChange={setPage}
          disabled={query.isFetching}
        />
      ) : null}
    </Page>
  )
}
export default AdminUsers
