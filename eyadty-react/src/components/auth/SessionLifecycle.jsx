import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { sessionCleared } from '../../store/authSlice'
import { saveSession } from '../../utility/session'

function SessionLifecycle() {
  const dispatch = useDispatch()
  const session = useSelector(state => state.auth)

  useEffect(() => {
    // Remove expired/malformed persisted sessions even if no API request is made.
    saveSession(session)
    if (!session.token) return
    function checkExpiry() {
      if (Date.now() >= session.expiresAt) {
        dispatch(sessionCleared({ sessionId: session.sessionId, reason: 'expired' }))
      }
    }
    const timer = setTimeout(checkExpiry, Math.min(Math.max(0, session.expiresAt - Date.now()), 2_147_483_647))
    window.addEventListener('focus', checkExpiry)
    document.addEventListener('visibilitychange', checkExpiry)
    return () => {
      clearTimeout(timer)
      window.removeEventListener('focus', checkExpiry)
      document.removeEventListener('visibilitychange', checkExpiry)
    }
  }, [dispatch, session])

  return null
}

export default SessionLifecycle
