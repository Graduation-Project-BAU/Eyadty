import { t, translate, messages } from '../../i18n/index.js'
import { useTranslation } from 'react-i18next'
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
  useTranslation()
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
      title={t('manageAccounts')}
      description={t('accountIdentityRolesAndActivationStatus')}
      actions={
        <button
          className={secondaryClass}
          disabled={query.isFetching}
          onClick={query.refetch}
        >
          <Icon name="refresh" className={`size-4 ${query.isFetching ? 'motion-safe:animate-spin' : ''}`} />{t('refresh')}</button>
      }
    >
      {location.state?.deletedAccount ? <p role="status" className="mb-5 text-primary-800">{translate(location.state.deletedAccount)}</p> : null}
      <div className={`${panelClass} grid items-end gap-4 md:grid-cols-[1.5fr_1fr_1fr]`}>
        <label><span className="mb-2 block text-sm font-semibold">{t('searchThisPage')}</span><input type="search" value={search} onChange={event => setSearch(event.target.value)} placeholder={t('nameEmailOrPhone')} className={inputClass} /></label>
        <label><span className="mb-2 block text-sm font-semibold">{t('role')}</span><select value={role} onChange={event => setRole(event.target.value)} className={inputClass}><option value="">{t('allRoles')}</option>{[messages.patient, messages.doctor, messages.admin].map(item => <option key={item} value={item}>{translate(item)}</option>)}</select></label>
        <label><span className="mb-2 block text-sm font-semibold">{t('status')}</span><select value={status} onChange={event => setStatus(event.target.value)} className={inputClass}><option value="">{t('allStatuses')}</option><option value="active">{t('active')}</option><option value="disabled">{t('disabled')}</option></select></label>
      </div>
      <div className="my-5 flex flex-wrap items-center justify-between gap-3"><p className="flex items-center gap-2 text-sm text-muted"><Icon name="info" className="size-4" />{t('filtersApplyToTheCurrentPage')}</p>{filtered ? <button type="button" className={secondaryClass} onClick={() => { setSearch(''); setRole(''); setStatus('') }}>{t('clearFilters')}</button> : null}</div>
      <QueryState
        query={query}
        empty={!users.length}
        emptyMessage={translate(filtered ? messages.noAccountsOnThisPageMatchTheseFilters : messages.noAccountsFound)}
      />
      <div className="space-y-4 md:hidden">
        {!query.error &&
          users.map((user) => (
            <article key={user.id} className={panelClass}>
              <div className="flex items-center gap-3"><span aria-hidden="true" className="clinic-avatar">{translate(initials(user.fullName))}</span><h2 className="break-words text-xl font-semibold">{user.fullName}</h2></div>
              <p className="mt-2 break-words">{user.email}</p>
              <p className="mt-3 text-sm text-muted">
                {translate(user.roles.join(', '))} ·{translate(' ')}
                {translate(user.isActive ? messages.active : messages.disabled)} {t('email2')}{translate(' ')}
                {translate(user.emailConfirmed ? 'confirmed' : messages.notConfirmed2)}
              </p>
              <Link
                to={`/admin/users/${encodeURIComponent(user.id)}`}
                className={`${secondaryClass} mt-4`}
              >{t('viewAccount')}</Link>
            </article>
          ))}
      </div>
      {users.length && !query.error ? <div className="hidden overflow-x-auto rounded-panel border border-line bg-surface md:block">
        <table className="clinic-table"><caption className="sr-only">{t('accountsOnTheCurrentPage')}</caption><thead><tr>{[messages.account4, messages.roles, messages.status, messages.email, messages.action].map(label => <th key={label} scope="col">{translate(label)}</th>)}</tr></thead><tbody>
          {users.map(user => <tr key={user.id}>
            <td><div className="flex items-center gap-3"><span aria-hidden="true" className="clinic-avatar">{translate(initials(user.fullName))}</span><div className="min-w-0"><p className="font-semibold">{user.fullName}</p><p className="mt-1 max-w-64 break-words text-xs text-muted">{translate(user.email || messages.noEmail)}</p></div></div></td>
            <td><div className="flex flex-wrap gap-1">{user.roles.map(item => <span key={item} className="clinic-tag">{translate(item)}</span>)}</div></td>
            <td><span className={`clinic-tag ${user.isActive ? 'bg-mint text-primary-800' : 'bg-neutral-surface text-neutral-ink'}`}>{translate(user.isActive ? messages.active : messages.disabled)}</span></td>
            <td><span className={`clinic-tag ${user.emailConfirmed ? '' : 'bg-warning-surface text-warning-ink'}`}>{translate(user.emailConfirmed ? messages.confirmed : messages.pending)}</span></td>
            <td><Link to={`/admin/users/${encodeURIComponent(user.id)}`} aria-label={t('viewAccountFor', { value0: user.fullName })} className="inline-flex min-h-11 items-center gap-2 whitespace-nowrap font-semibold text-primary-700 hover:underline">{t('viewAccount')}<Icon name="arrow" className="size-4" /></Link></td>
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
