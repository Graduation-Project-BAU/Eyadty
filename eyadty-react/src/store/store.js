import { configureStore } from '@reduxjs/toolkit'
import { baseApi } from './api/baseApi.js'
import authReducer from './authSlice.js'
import { sessionMiddleware } from './sessionMiddleware.js'
import { setupListeners } from '@reduxjs/toolkit/query'

const store = configureStore({
  reducer: {
    auth: authReducer,
    [baseApi.reducerPath]: baseApi.reducer,
  },
  middleware: getDefaultMiddleware =>
    getDefaultMiddleware().concat(sessionMiddleware, baseApi.middleware),
})

setupListeners(store.dispatch)
export default store
