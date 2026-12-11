import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import AppRouter from './routes/AppRouter'
import SessionLifecycle from './components/auth/SessionLifecycle'
import PageErrorBoundary from './components/common/PageErrorBoundary'

function App() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
    const titles = { '/': 'Your care, together', '/login': 'Sign in', '/register': 'Create your account', '/confirm-email': 'Confirm your email', '/forgot-password': 'Password recovery', '/reset-password': 'Reset your password' }
    if (titles[pathname]) document.title = `${titles[pathname]} | Eyadty`
    document.getElementById('main-content')?.focus({ preventScroll: true })
  }, [pathname])
  return <><SessionLifecycle /><PageErrorBoundary resetKey={pathname}><AppRouter /></PageErrorBoundary></>
}

export default App
