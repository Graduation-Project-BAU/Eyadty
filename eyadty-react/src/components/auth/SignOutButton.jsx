import { useDispatch, useStore } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { useLogoutAllMutation } from '../../store/api/authApi'
import { sessionCleared } from '../../store/authSlice'
import { ROUTES } from '../../utility/constants'

function SignOutButton({ className = '', onClick }) {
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

  return <button type="button" onClick={handleSignOut} disabled={isLoading} className={className} title="Sign out of all devices">{isLoading ? 'Signing out…' : 'Sign out'}</button>
}

export default SignOutButton
