import { t } from '../../i18n/index.js'
import { useTranslation } from 'react-i18next'
import { secondaryClass } from '../../utility/styles'
function Pagination({ page, totalCount, pageSize = 20, onChange, disabled }) {
  useTranslation()
  const pages = Math.max(1, Math.ceil((totalCount ?? 0) / pageSize))
  return (
    <nav
      aria-label={t('pagination')}
      className="mt-6 flex flex-wrap items-center justify-between gap-3"
    >
      <button
        type="button"
        disabled={disabled || page <= 1}
        onClick={() => onChange(page - 1)}
        className={secondaryClass}
      >{t('previous')}</button>
      <p role="status">{t('paginationSummary', { page, pages, count: totalCount ?? 0 })}</p>
      <button
        type="button"
        disabled={disabled || page >= pages}
        onClick={() => onChange(page + 1)}
        className={secondaryClass}
      >{t('next')}</button>
    </nav>
  )
}
export default Pagination
