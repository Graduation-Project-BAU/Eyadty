import { generatePath, Link } from 'react-router-dom'
import { ROUTES } from '../../utility/constants'
import Icon from '../common/Icon'

function DepartmentCard({ department, headingAs: Heading = 'h2', compact = false }) {
  return (
    <article className={`flex h-full min-w-0 flex-col items-start rounded-panel border border-line bg-surface shadow-panel hover:border-primary-700/40 ${compact ? 'home-card home-interactive p-4 sm:p-5' : 'p-6 transition-colors sm:p-8'}`}>
      <span aria-hidden="true" className={`flex items-center justify-center rounded-control bg-primary-50 text-primary-700 ${compact ? 'mb-3 size-9' : 'mb-6 size-12'}`}>
        <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round">
          <path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6V3Z" />
        </svg>
      </span>
      <Heading className="text-xl font-semibold break-words">{department.name}</Heading>
      {department.description ? <p className={`leading-relaxed break-words text-muted ${compact ? 'mt-2 text-sm' : 'mt-3'}`}>{department.description}</p> : null}
      {department.isBookingEnabled === false ? (
        <p className="mt-5 border-t border-line pt-4 text-sm font-medium text-muted">New bookings are currently paused.</p>
      ) : null}
      <div className="grow" />
      <Link
        data-home-reveal={compact ? '1' : undefined}
        to={generatePath(ROUTES.DEPARTMENT_DOCTORS, { id: department.id })}
        aria-label={`View doctors in ${department.name}`}
        className={`inline-flex min-h-11 w-full items-center justify-center gap-3 rounded-control border border-control-border px-5 py-2 text-sm font-semibold text-primary-800 hover:border-primary-700 hover:bg-primary-50 ${compact ? 'home-interactive mt-4' : 'mt-6 transition-colors'}`}
      >
        View doctors<Icon name="arrow" className="size-4" />
      </Link>
    </article>
  )
}

export default DepartmentCard
