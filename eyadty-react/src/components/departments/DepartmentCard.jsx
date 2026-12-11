import { generatePath, Link } from 'react-router-dom'
import { ROUTES } from '../../utility/constants'
import Icon from '../common/Icon'

function DepartmentCard({ department, headingAs: Heading = 'h2' }) {
  return (
    <article className="flex h-full min-w-0 flex-col items-start rounded-panel border border-line bg-surface p-6 shadow-panel transition-colors hover:border-primary-700/40 sm:p-8">
      <span aria-hidden="true" className="mb-6 flex size-12 items-center justify-center rounded-control bg-primary-50 text-primary-700">
        <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round">
          <path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6V3Z" />
        </svg>
      </span>
      <Heading className="text-xl font-semibold break-words">{department.name}</Heading>
      {department.description ? <p className="mt-3 leading-relaxed break-words text-muted">{department.description}</p> : null}
      {department.isBookingEnabled === false ? (
        <p className="mt-5 border-t border-line pt-4 text-sm font-medium text-muted">New bookings are currently paused.</p>
      ) : null}
      <div className="grow" />
      <Link
        to={generatePath(ROUTES.DEPARTMENT_DOCTORS, { id: department.id })}
        aria-label={`View doctors in ${department.name}`}
        className="mt-6 inline-flex min-h-11 w-full items-center justify-center gap-3 rounded-control border border-control-border px-5 py-2 text-sm font-semibold text-primary-800 transition-colors hover:border-primary-700 hover:bg-primary-50"
      >
        View doctors<Icon name="arrow" className="size-4" />
      </Link>
    </article>
  )
}

export default DepartmentCard
