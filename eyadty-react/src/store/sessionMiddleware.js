import { sessionEstablished, sessionCleared } from './authSlice.js'
import { baseApi } from './api/baseApi.js'
import { saveSession } from '../utility/session.js'

export const sessionMiddleware = store => next => action => {
  const previousId = store.getState().auth.sessionId
  const result = next(action)
  if (sessionEstablished.match(action) || sessionCleared.match(action)) {
    const session = store.getState().auth
    if (session.sessionId !== previousId) {
      saveSession(session)
      // No profile or other private query result may survive an account change.
      store.dispatch(baseApi.util.resetApiState())
    }
  }
  return result
}
