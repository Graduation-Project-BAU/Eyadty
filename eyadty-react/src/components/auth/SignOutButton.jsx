import { t, translate, messages } from '../../i18n/index.js'
import { useTranslation } from 'react-i18next'
import { useDispatch, useStore } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { useLogoutAllMutation } from '../../store/api/authApi'
import { sessionCleared } from '../../store/authSlice'
import { ROUTES } from '../../utility/constants'

function SignOutButton({ className = '', onClick }) {
  useTranslation()
  const [logoutAll, { isLoading }] = useLogoutAllMutation()
  const dispatch = useDispatch()
  const store = useStore()
  const navigate = useNavigate()

  async function handleSignOut(event) {
    if (isLoading) return
    onClick?.(event)
    const { sessionId } = store.getState().auth
    const result = await logoutAll()
    const currentId = store.getState().auth.sessionId
    if (currentId && currentId !== sessionId) return
    dispatch(sessionCleared({ sessionId: currentId, reason: 'signed-out' }))
    navigate(ROUTES.LOGIN, {
      replace: true,
      state: { logoutWarning: Boolean(result.error && result.error.status !== 401) },
    })
  }

  return <button type="button" onClick={handleSignOut} disabled={isLoading} className={className} title={t('signOutOfAllDevices')}>{translate(isLoading ? messages.signingOut : messages.signOut)}</button>
}

export default SignOutButton
