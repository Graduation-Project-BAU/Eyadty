import { Suspense } from 'react'
import { Outlet } from 'react-router-dom'
import Header from './Header'
function PublicLayout() {
  return (
    <>
      <Header />
      <main
        id="main-content"
        tabIndex={-1}
        className="mx-auto min-h-[calc(100vh-5rem)] max-w-7xl px-5 py-12 sm:px-8 sm:py-16"
      >
        <Suspense fallback={<p role="status">Loading page…</p>}>
          <Outlet />
        </Suspense>
      </main>
    </>
  )
}
export default PublicLayout
