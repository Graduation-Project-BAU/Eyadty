import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import AppRouter from './routes/AppRouter'
import SessionLifecycle from './components/auth/SessionLifecycle'
import PageErrorBoundary from './components/common/PageErrorBoundary'
import MedicineParticles from './components/common/MedicineParticles'

function App() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0, behavior: 'instant' })
      document.getElementById('main-content')?.focus({ preventScroll: true })
    }
    const titles = { '/': 'Your care, together', '/login': 'Sign in', '/register': 'Create your account', '/confirm-email': 'Confirm your email', '/forgot-password': 'Password recovery', '/reset-password': 'Reset your password' }
    if (titles[pathname]) document.title = `${titles[pathname]} | Eyadty`
  }, [pathname, hash])
  return <><SessionLifecycle /><MedicineParticles /><PageErrorBoundary resetKey={pathname}><AppRouter /></PageErrorBoundary></>
}

export default App
