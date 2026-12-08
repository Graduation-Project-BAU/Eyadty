import { createSlice } from '@reduxjs/toolkit'
import { emptySession, loadSession } from '../utility/session.js'

const authSlice = createSlice({
  name: 'auth',
  initialState: loadSession,
  reducers: {
    sessionEstablished: (_state, action) => action.payload,
    sessionCleared: (state, action) => {
      // A late response from a previous account must not sign out the next account.
      if (action.payload?.sessionId && action.payload.sessionId !== state.sessionId) return
      return { ...emptySession, reason: action.payload?.reason ?? null }
    },
  },
})

export const { sessionEstablished, sessionCleared } = authSlice.actions
export default authSlice.reducer
