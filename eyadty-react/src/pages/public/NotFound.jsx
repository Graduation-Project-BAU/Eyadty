import { Link } from 'react-router-dom'
import { ROUTES } from '../../utility/constants'

function NotFound() {
  return (
    <section aria-labelledby="not-found-heading">
      <h1 id="not-found-heading">Page not found</h1>
      <p className="mt-4 text-muted">The page you are looking for could not be found.</p>
      <Link to={ROUTES.HOME} className="mt-6 inline-flex min-h-11 items-center rounded-control bg-primary-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-800">
        Back to home
      </Link>
    </section>
  )
}

export default NotFound
