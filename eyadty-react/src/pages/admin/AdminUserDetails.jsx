import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  useGetAdminUserQuery,
  useSetAccountStatusMutation,
} from '../../store/api/adminApi'
import Page from '../../components/common/Page'
import QueryState from '../../components/common/QueryState'
import ConfirmDialog from '../../components/common/ConfirmDialog'
import { formatDateTime } from '../../utility/clinic'
import { panelClass, buttonClass, secondaryClass } from '../../utility/styles'
function AdminUserDetails() {
  const { id } = useParams()
  const query = useGetAdminUserQuery(id)
  const [setStatus, { isLoading, error, reset }] = useSetAccountStatusMutation()
  const [confirming, setConfirming] = useState(false)
  const [feedback, setFeedback] = useState('')
  const user = query.currentData
  async function confirm() {
    if (isLoading) return
    const result = await setStatus({ id, isActive: !user.isActive })
    if (!result.error) {
      setConfirming(false)
      setFeedback('Account status updated.')
    }
  }
  return (
    <Page
      title="Account details"
      actions={
        <Link className={secondaryClass} to="/admin/users">
          All accounts
        </Link>
      }
    >
      <QueryState query={query} />
      {user && !query.error ? (
        <section className={panelClass}>
          <h2>{user.fullName}</h2>
          <dl className="mt-6 space-y-3">
            {[
              ['Email', user.email],
              ['Phone', user.phoneNumber || 'Not provided'],
              ['Roles', user.roles.join(', ')],
              ['Account status', user.isActive ? 'Active' : 'Disabled'],
              [
                'Email confirmation',
                user.emailConfirmed ? 'Confirmed' : 'Not confirmed',
              ],
              ['Lockout end', formatDateTime(user.lockoutEnd)],
            ].map(([name, value]) => (
              <div
                key={name}
                className="flex flex-wrap justify-between gap-3 border-b border-line py-3"
              >
                <dt className="font-semibold">{name}</dt>
                <dd className="break-all">{value}</dd>
              </div>
            ))}
          </dl>
          {feedback ? (
            <p role="status" className="mt-5 text-primary-800">
              {feedback}
            </p>
          ) : null}
          <button
            className={`${buttonClass} mt-6`}
            disabled={query.isFetching}
            onClick={() => {
              reset()
              setConfirming(true)
            }}
          >
            {user.isActive ? 'Disable account' : 'Activate account'}
          </button>
        </section>
      ) : null}
      {confirming && user ? (
        <ConfirmDialog
          title={
            user.isActive ? 'Disable this account?' : 'Activate this account?'
          }
          pending={isLoading}
          error={error}
          onClose={() => setConfirming(false)}
          onConfirm={confirm}
          confirmLabel={user.isActive ? 'Disable account' : 'Activate account'}
        >
          <p>
            {user.fullName} · {user.email}
          </p>
          <p>
            Changing account status invalidates existing sessions. An
            administrator cannot deactivate their own account.
          </p>
        </ConfirmDialog>
      ) : null}
    </Page>
  )
}
export default AdminUserDetails
