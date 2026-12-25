import RatingInvitation from '../appointments/RatingInvitation'

import { useTranslation } from 'react-i18next'
import { Suspense } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { useSelector } from 'react-redux'
import Header from './Header'
import Footer from './Footer'
import PatientNavigation from './PatientNavigation'
import QueryState from '../common/QueryState'
import EyadtyAssistant from '../assistant/EyadtyAssistant'
function PublicLayout() {
  useTranslation()
  const { pathname } = useLocation()
  const role = useSelector(state => state.auth.role)
  const workspace = pathname === '/doctor' || pathname.startsWith('/doctor/') || pathname.startsWith('/admin/') || (pathname === '/account/security' && (role === "Doctor" || role === "Admin"))
  const patient = role === "Patient" && (pathname.startsWith('/my-') || pathname === '/account/security')
  return (
    <div className="flex min-h-dvh min-w-0 flex-col overflow-x-clip">
      <Header />
      <main
        id="main-content"
        tabIndex={-1}
        className={`mx-auto w-full flex-1 px-5 py-8 sm:px-8 sm:py-10 ${workspace ? 'max-w-[1440px]' : 'max-w-7xl'}`}
      >
        {patient && pathname !== '/my-overview' ? <PatientNavigation /> : null}
        {role === 'Patient' ? <RatingInvitation /> : null}
        <Suspense fallback={<QueryState query={{ isLoading: true }} />}>
          <Outlet />
        </Suspense>
      </main>
      {!workspace ? <Footer /> : null}
      {!workspace ? <EyadtyAssistant /> : null}
    </div>
  )
}
export default PublicLayout
