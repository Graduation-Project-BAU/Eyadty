import { translate, t } from '../../i18n/index.js'
import { useTranslation } from 'react-i18next'
import { generatePath, Link } from 'react-router-dom'
import { ROUTES } from '../../utility/constants'
import Icon from '../common/Icon'

function DepartmentCard({ department, headingAs: Heading = 'h2', compact = false }) {
  useTranslation()
  return (
    <article className={`flex h-full min-w-0 flex-col items-start rounded-panel border border-line bg-surface shadow-panel hover:border-primary-700/40 focus-within:border-primary-700/60 ${compact ? 'home-card home-interactive p-4 sm:p-5' : 'directory-card p-5 sm:p-6'}`}>
      <span aria-hidden="true" className={`flex items-center justify-center rounded-control bg-primary-50 text-primary-700 ${compact ? 'mb-3 size-9' : 'directory-icon mb-4 size-11 border border-primary-700/15'}`}>
        <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round">
          <path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6V3Z" />
        </svg>
      </span>
      <Heading className="text-xl font-semibold break-words">{translate(department.name)}</Heading>
      {department.description ? <p className={`leading-relaxed break-words text-muted ${compact ? 'mt-2 text-sm' : 'mt-3'}`}>{translate(department.description)}</p> : null}
      {department.isBookingEnabled === false ? (
        <p className="mt-4 inline-flex items-center gap-2 rounded-control bg-warning-surface px-2.5 py-1.5 text-sm font-medium text-warning-ink">
          <Icon name="pause" className="size-4" />{t('newBookingsAreCurrentlyPaused')}</p>
      ) : null}
      <div className="grow" />
      <Link
        data-home-reveal={compact ? '1' : undefined}
        to={generatePath(ROUTES.DEPARTMENT_DOCTORS, { id: department.id })}
        state={{ departmentId: department.id, departmentName: department.name }}
        aria-label={t('viewDoctorsIn', { value0: translate(department.name) })}
        className={`inline-flex min-h-11 w-full items-center justify-center gap-3 rounded-control border border-control-border px-5 py-2 text-sm font-semibold text-primary-800 hover:border-primary-700 hover:bg-primary-50 ${compact ? 'home-interactive mt-4' : 'clinic-button directory-action mt-5'}`}
      >{t('viewDoctors')}<Icon name="arrow" className={compact ? 'size-4' : 'directory-arrow size-4'} />
      </Link>
    </article>
  )
}

export default DepartmentCard
