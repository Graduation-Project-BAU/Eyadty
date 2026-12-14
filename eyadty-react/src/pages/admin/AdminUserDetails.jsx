import { messages, t, translate } from '../../i18n/index.js'
import { useTranslation } from 'react-i18next'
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
  useTranslation()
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
    if (!result.error) navigate('/admin/users', { replace: true, state: { deletedAccount: messages.accountPermanentlyDeleted } })
  }
  async function confirm() {
    if (isLoading || !confirming || confirming.id !== id) return
    const result = await setStatus({ id: confirming.id, isActive: confirming.isActive })
    if (!result.error) {
      setConfirming(null)
      setFeedback({ id, message: confirming.isActive ? messages.accountActivated : messages.accountDisabledExistingSessionsHaveBeenRevoked })
    }
  }
  return (
    <Page
      title={t('accountDetails')}
      description={t('reviewAccountIdentityAndManageSignInAccess')}
      actions={
        <Link className={secondaryClass} to="/admin/users">{t('allAccounts')}</Link>
      }
    >
      <QueryState query={query} />
      {user && !query.error ? (
        <div className="grid min-w-0 items-start gap-6 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <section className={panelClass}>
          <div className="flex items-center gap-4"><span aria-hidden="true" className="clinic-avatar size-16 text-xl">{translate(initials(user.fullName))}</span><div className="min-w-0 flex-1"><h2 className="[overflow-wrap:anywhere]">{translate(user.fullName)}</h2><div className="mt-2 flex flex-wrap gap-1.5">{user.roles.map(role => <span key={role} className="clinic-tag">{translate(role)}</span>)}{ownAccount ? <span className="clinic-tag">{t('yourAccount')}</span> : null}</div></div></div>
          <dl className="mt-6 space-y-3">
            {[
              [messages.email, user.email],
              [messages.phone, user.phoneNumber || messages.notProvided],
              [messages.roles, user.roles.join(', ')],
              [messages.accountStatus, user.isActive ? messages.active : messages.disabled],
              [
                messages.emailConfirmation,
                user.emailConfirmed ? messages.confirmed : messages.notConfirmed,
              ],
              [messages.signInLockout, user.lockoutEnd && new Date(user.lockoutEnd).getTime() > now ? t('until', { value0: translate(formatDateTime(user.lockoutEnd)) }) : messages.notLocked],
            ].map(([name, value]) => (
              <div
                key={name}
                className="grid min-w-0 gap-1 border-b border-line py-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] sm:gap-3"
              >
                <dt className="font-semibold">{translate(name)}</dt>
                <dd className="min-w-0 [overflow-wrap:anywhere] sm:text-end">{translate(value)}</dd>
              </div>
            ))}
          </dl>
        </section>
        <section className={panelClass}>
          <h2 className="flex items-center gap-3 text-xl"><Icon name="shield" className="text-primary-700" /><span className="min-w-0 [overflow-wrap:anywhere]">{t('accountAccess')}</span></h2>
          <p className="mt-4 text-sm leading-relaxed text-muted">{translate(user.isActive ? messages.thisAccountIsActiveDisablingItPreventsSign : messages.thisAccountIsDisabledActivatingItAllowsSign)}</p>
          {ownAccount && user.isActive ? <p role="note" className="mt-4 rounded-control bg-primary-50 p-4 text-sm text-primary-800">{t('youreViewingYourOwnAdministratorAccountYouCant')}</p> : null}
          {feedback?.id === id ? (
            <p role="status" className="mt-5 text-primary-800">
              {translate(feedback.message)}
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
            {translate(user.isActive ? messages.disableAccount : messages.activateAccount)}
          </button>
          <DeleteAccountControl key={id} user={user} ownAccount={ownAccount} disabled={query.isFetching || isLoading || Boolean(confirming)} pending={deletion.isLoading} error={deletion.error} onReset={deletion.reset} onDelete={removeAccount} />
        </section>
        </div>
      ) : null}
      {confirming?.id === id && user ? (
        <ConfirmDialog
          title={translate(
            confirming.isActive ? messages.activateThisAccount : messages.disableThisAccount
          )}
          pending={isLoading}
          error={error}
          onClose={() => { if (!isLoading) setConfirming(null) }}
          onConfirm={confirm}
          confirmLabel={translate(confirming.isActive ? messages.activateAccount : messages.disableAccount)}
        >
          <p>
            {translate(confirming.fullName)} · {translate(confirming.email)}
          </p>
          <p>{t('changingAccountStatusInvalidatesExistingSessionsAnAdministrator')}</p>
        </ConfirmDialog>
      ) : null}
    </Page>
  )
}
export default AdminUserDetails
