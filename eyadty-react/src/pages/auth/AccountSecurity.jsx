import { useSelector } from 'react-redux'
import Page from '../../components/common/Page'
import ChangePasswordForm from '../../components/profile/ChangePasswordForm'
import WorkspaceLayout from '../../components/layout/WorkspaceLayout'
import Icon from '../../components/common/Icon'
import SignOutButton from '../../components/auth/SignOutButton'
import { panelClass, dangerClass } from '../../utility/styles'
function AccountSecurity() {
  const role = useSelector(state => state.auth.role)
  const content = (
    <Page
      title="Account security"
      description="Update your password and manage sign-in access."
    >
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <ChangePasswordForm />
        <aside className="space-y-5"><section className={panelClass}><span className="mb-4 flex size-11 items-center justify-center rounded-control bg-primary-50 text-primary-700"><Icon name="shield" /></span><h2 className="text-xl">Protect your account</h2><p className="mt-3 text-sm leading-relaxed text-muted">Use a password you don’t use elsewhere. Updating it ends existing sessions and asks you to sign in again.</p><span className="clinic-tag mt-5">{role} account</span></section><section className={panelClass}><h2 className="text-xl">Sign out everywhere</h2><p className="mt-3 text-sm leading-relaxed text-muted">End your current sign-ins on all devices, including this one.</p><SignOutButton className={`${dangerClass} mt-5 w-full`} /></section></aside>
      </div>
    </Page>
  )
  return role === 'Admin' || role === 'Doctor' ? <WorkspaceLayout role={role}>{content}</WorkspaceLayout> : content
}
export default AccountSecurity
