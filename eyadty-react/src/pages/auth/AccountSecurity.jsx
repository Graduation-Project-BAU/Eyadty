import Page from '../../components/common/Page'
import ChangePasswordForm from '../../components/profile/ChangePasswordForm'
function AccountSecurity() {
  return (
    <Page
      title="Account security"
      description="Manage your password. Successful password changes end existing sessions."
    >
      <div className="max-w-3xl">
        <ChangePasswordForm />
      </div>
    </Page>
  )
}
export default AccountSecurity
