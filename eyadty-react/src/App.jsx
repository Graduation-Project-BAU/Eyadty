import { messages, t, translate } from './i18n/index.js'
import { useTranslation } from 'react-i18next'
import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import AppRouter from './routes/AppRouter'
import SessionLifecycle from './components/auth/SessionLifecycle'
import PageErrorBoundary from './components/common/PageErrorBoundary'
import ClinicBackground from './components/common/ClinicBackground'
import ValidationLanguage from './components/common/ValidationLanguage'

function App() {
  const { i18n } = useTranslation()
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0, behavior: 'instant' })
      document.getElementById('main-content')?.focus({ preventScroll: true })
    }
    const titles = { '/': messages.yourCareTogether, '/login': messages.signIn, '/register': messages.createYourAccount, '/confirm-email': messages.confirmYourEmail, '/forgot-password': messages.passwordRecovery, '/reset-password': messages.resetYourPassword }
    if (titles[pathname]) document.title = t('eyadty', { value0: translate(titles[pathname]) })
  }, [pathname, hash, i18n.language])
  return <><SessionLifecycle /><ValidationLanguage /><ClinicBackground /><PageErrorBoundary resetKey={pathname}><AppRouter /></PageErrorBoundary></>
}

export default App
