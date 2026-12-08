import { configureStore } from '@reduxjs/toolkit'
import { baseApi } from './api/baseApi.js'
import authReducer from './authSlice.js'
import { sessionMiddleware } from './sessionMiddleware.js'

const store = configureStore({
  reducer: {
    auth: authReducer,
    [baseApi.reducerPath]: baseApi.reducer,
  },
  middleware: getDefaultMiddleware =>
    getDefaultMiddleware().concat(sessionMiddleware, baseApi.middleware),
})

export default store
