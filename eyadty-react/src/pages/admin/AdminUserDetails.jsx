import { useState } from 'react'
import { useSelector } from 'react-redux'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  useGetAdminUserQuery,
  useSetAccountStatusMutation,
  useDeleteAccountMutation,
} from '../../store/api/adminApi'
import Page from '../../components/common/Page'
import QueryState from '../../components/common/QueryState'
import ConfirmDialog from '../../components/common/ConfirmDialog'
import DeleteAccountControl from '../../components/admin/DeleteAccountControl'
import Icon from '../../components/common/Icon'
import useNow from '../../hooks/useNow'
import { formatDateTime, initials } from '../../utility/clinic'
import { panelClass, buttonClass, dangerClass, secondaryClass } from '../../utility/styles'

function accountIdFromToken(token) {
  try {
    const claims = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')))
    return claims['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier'] ?? claims.nameid ?? claims.sub
  } catch { return null }
}
function AdminUserDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  const query = useGetAdminUserQuery(id)
  const [setStatus, { isLoading, error, reset }] = useSetAccountStatusMutation()
  const [confirming, setConfirming] = useState(null)
  const [deleteAccount, deletion] = useDeleteAccountMutation()
  const [feedback, setFeedback] = useState(null)
  const token = useSelector(state => state.auth.token)
  const now = useNow()
  const user = query.currentData
  const ownAccount = Boolean(user && accountIdFromToken(token) === user.id)
  async function removeAccount() {
    if (ownAccount || deletion.isLoading || isLoading) return
    const result = await deleteAccount(id)
    if (!result.error) navigate('/admin/users', { replace: true, state: { deletedAccount: 'Account permanently deleted.' } })
  }
  async function confirm() {
    if (isLoading || !confirming || confirming.id !== id) return
    const result = await setStatus({ id: confirming.id, isActive: confirming.isActive })
    if (!result.error) {
      setConfirming(null)
      setFeedback({ id, message: confirming.isActive ? 'Account activated.' : 'Account disabled. Existing sessions have been revoked.' })
    }
  }
  return (
    <Page
      title="Account details"
      description="Review account identity and manage sign-in access."
      actions={
        <Link className={secondaryClass} to="/admin/users">
          All accounts
        </Link>
      }
    >
      <QueryState query={query} />
      {user && !query.error ? (
        <div className="grid min-w-0 items-start gap-6 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <section className={panelClass}>
          <div className="flex items-center gap-4"><span aria-hidden="true" className="clinic-avatar size-16 text-xl">{initials(user.fullName)}</span><div className="min-w-0 flex-1"><h2 className="[overflow-wrap:anywhere]">{user.fullName}</h2><div className="mt-2 flex flex-wrap gap-1.5">{user.roles.map(role => <span key={role} className="clinic-tag">{role}</span>)}{ownAccount ? <span className="clinic-tag">Your account</span> : null}</div></div></div>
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
              ['Sign-in lockout', user.lockoutEnd && new Date(user.lockoutEnd).getTime() > now ? `Until ${formatDateTime(user.lockoutEnd)}` : 'Not locked'],
            ].map(([name, value]) => (
              <div
                key={name}
                className="grid min-w-0 gap-1 border-b border-line py-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] sm:gap-3"
              >
                <dt className="font-semibold">{name}</dt>
                <dd className="min-w-0 [overflow-wrap:anywhere] sm:text-right">{value}</dd>
              </div>
            ))}
          </dl>
        </section>
        <section className={panelClass}>
          <h2 className="flex items-center gap-3 text-xl"><Icon name="shield" className="text-primary-700" /><span className="min-w-0 [overflow-wrap:anywhere]">Account access</span></h2>
          <p className="mt-4 text-sm leading-relaxed text-muted">{user.isActive ? 'This account is active. Disabling it prevents sign-in and ends its existing sessions.' : 'This account is disabled. Activating it allows sign-in again, subject to email confirmation and any temporary lockout.'}</p>
          {ownAccount && user.isActive ? <p role="note" className="mt-4 rounded-control bg-primary-50 p-4 text-sm text-primary-800">You’re viewing your own administrator account. You can’t disable it.</p> : null}
          {feedback?.id === id ? (
            <p role="status" className="mt-5 text-primary-800">
              {feedback.message}
            </p>
          ) : null}
          <button
            className={`${user.isActive ? dangerClass : buttonClass} mt-6 w-full`}
            disabled={query.isFetching || isLoading || deletion.isLoading || (ownAccount && user.isActive)}
            onClick={() => {
              reset()
              setConfirming({ id, isActive: !user.isActive, fullName: user.fullName, email: user.email })
            }}
          >
            {user.isActive ? 'Disable account' : 'Activate account'}
          </button>
          <DeleteAccountControl key={id} user={user} ownAccount={ownAccount} disabled={query.isFetching || isLoading || Boolean(confirming)} pending={deletion.isLoading} error={deletion.error} onReset={deletion.reset} onDelete={removeAccount} />
        </section>
        </div>
      ) : null}
      {confirming?.id === id && user ? (
        <ConfirmDialog
          title={
            confirming.isActive ? 'Activate this account?' : 'Disable this account?'
          }
          pending={isLoading}
          error={error}
          onClose={() => { if (!isLoading) setConfirming(null) }}
          onConfirm={confirm}
          confirmLabel={confirming.isActive ? 'Activate account' : 'Disable account'}
        >
          <p>
            {confirming.fullName} · {confirming.email}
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
