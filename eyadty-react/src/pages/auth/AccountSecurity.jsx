import { t, translate } from '../../i18n/index.js'
import { useTranslation } from 'react-i18next'
import { useSelector } from 'react-redux'
import Page from '../../components/common/Page'
import ChangePasswordForm from '../../components/profile/ChangePasswordForm'
import WorkspaceLayout from '../../components/layout/WorkspaceLayout'
import Icon from '../../components/common/Icon'
import SignOutButton from '../../components/auth/SignOutButton'
import { panelClass, dangerClass } from '../../utility/styles'
function AccountSecurity() {
  useTranslation()
  const role = useSelector(state => state.auth.role)
  const content = (
    <Page
      title={t('accountSecurity')}
      description={t('updateYourPasswordAndManageSignInAccess')}
    >
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <ChangePasswordForm />
        <aside className="space-y-5"><section className={panelClass}><span className="mb-4 flex size-11 items-center justify-center rounded-control bg-primary-50 text-primary-700"><Icon name="shield" /></span><h2 className="text-xl">{t('protectYourAccount')}</h2><p className="mt-3 text-sm leading-relaxed text-muted">{t('useAPasswordYouDontUseElsewhereUpdating')}</p><span className="clinic-tag mt-5">{translate(role)} {t('account2')}</span></section><section className={panelClass}><h2 className="text-xl">{t('signOutEverywhere')}</h2><p className="mt-3 text-sm leading-relaxed text-muted">{t('endYourCurrentSignInsOnAllDevices')}</p><SignOutButton className={`${dangerClass} mt-5 w-full`} /></section></aside>
      </div>
    </Page>
  )
  return role === "Admin" || role === "Doctor" ? <WorkspaceLayout role={role}>{translate(content)}</WorkspaceLayout> : content
}
export default AccountSecurity
