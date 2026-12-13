import { t, translate, messages } from '../../i18n/index.js'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { useGetMyProfileQuery } from '../../store/api/patientsApi'
import PersonalInformationForm from '../../components/profile/PersonalInformationForm'
import ChangePasswordForm from '../../components/profile/ChangePasswordForm'
import SignOutButton from '../../components/auth/SignOutButton'
import { getApiError } from '../../utility/apiError'
import { ROUTES } from '../../utility/constants'
import Page from '../../components/common/Page'
import QueryState from '../../components/common/QueryState'

function MyProfile() {
  useTranslation()
  const { currentData: profile, isLoading, isFetching, error, refetch } = useGetMyProfileQuery()
  if (isLoading || (!profile && !error)) return <Page title={t('myProfile')}><QueryState query={{ isLoading: true }} /></Page>
  if (!profile) {
    return (
      <section aria-labelledby="profile-heading">
        <h1 id="profile-heading">{t('myProfile')}</h1>
        <p role="alert" className="mt-4 text-danger">{translate(error?.status === 404 ? messages.yourPatientProfileCouldNotBeFoundPlease : getApiError(error, messages.weCouldntLoadYourProfilePleaseTryAgain))}</p>
        <button type="button" onClick={refetch} disabled={isFetching} className="mt-6 min-h-12 rounded-control border border-control-border px-5 py-3 font-semibold text-primary-800">{translate(isFetching ? messages.retrying : messages.tryAgain)}</button>
        <SignOutButton className="ms-3 min-h-12 rounded-control px-5 py-3 font-semibold text-primary-800" />
      </section>
    )
  }
  const initials = profile.fullName.split(/\s+/).filter(Boolean).slice(0, 2).map(part => part.charAt(0)).join('').toUpperCase()

  return (
    <Page title={t('myProfile')} description={t('manageYourPersonalDetailsAndAccountSettings')}>
      {error ? <p role="alert" className="mt-4 text-danger">{t('yourProfileCouldNotBeRefreshed')} {translate(getApiError(error))}</p> : null}
      <div className="mt-8 grid items-start gap-6 lg:grid-cols-[20rem_minmax(0,1fr)]">
        <aside aria-label={t('accountSummary')} className="min-w-0 rounded-panel border border-line bg-surface p-6 shadow-panel sm:p-8">
          <div className="text-center">
            <span aria-hidden="true" className="mx-auto flex size-28 items-center justify-center rounded-full bg-mint text-4xl font-semibold text-primary-800">{translate(initials)}</span>
            <h2 className="mt-5 break-words">{profile.fullName}</h2>
            <p className="mt-2 break-words text-sm text-muted">{profile.email}</p>
            <p className="mt-2 text-sm font-medium text-primary-700">{t('patientAccount')}</p>
          </div>
          <Link to={ROUTES.MY_APPOINTMENTS} className="mt-6 flex min-h-12 items-center gap-3 border-t border-line pt-5 font-semibold text-primary-800 underline-offset-4 hover:underline">{t('myAppointments')}</Link>
          <SignOutButton className="mt-6 min-h-12 w-full rounded-control border border-control-border px-5 py-3 font-semibold text-primary-800 disabled:cursor-wait disabled:opacity-60" />
          <p className="mt-3 text-sm text-muted">{t('signingOutEndsYourSessionsOnAllDevices')}</p>
        </aside>
        <div className="min-w-0 space-y-6">
          <PersonalInformationForm key={profile.id} profile={profile} />
          <ChangePasswordForm />
        </div>
      </div>
    </Page>
  )
}

export default MyProfile
