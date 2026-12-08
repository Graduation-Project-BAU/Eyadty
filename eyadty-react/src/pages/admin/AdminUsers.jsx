import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useGetAdminUsersQuery } from '../../store/api/adminApi'
import Page from '../../components/common/Page'
import QueryState from '../../components/common/QueryState'
import Pagination from '../../components/common/Pagination'
import { panelClass, secondaryClass } from '../../utility/styles'
function AdminUsers() {
  const [page, setPage] = useState(1)
  const query = useGetAdminUsersQuery(page)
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
          Refresh
        </button>
      }
    >
      <QueryState
        query={query}
        empty={!query.currentData?.items.length}
        emptyMessage="No accounts found."
      />
      <div className="space-y-4">
        {!query.error &&
          query.currentData?.items.map((user) => (
            <article key={user.id} className={panelClass}>
              <h2 className="text-xl font-semibold">{user.fullName}</h2>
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
