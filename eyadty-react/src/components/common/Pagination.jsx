import { secondaryClass } from '../../utility/styles'
function Pagination({ page, totalCount, pageSize = 20, onChange, disabled }) {
  const pages = Math.max(1, Math.ceil((totalCount ?? 0) / pageSize))
  return (
    <nav
      aria-label="Pagination"
      className="mt-6 flex flex-wrap items-center justify-between gap-3"
    >
      <button
        type="button"
        disabled={disabled || page <= 1}
        onClick={() => onChange(page - 1)}
        className={secondaryClass}
      >
        Previous
      </button>
      <p role="status">
        Page {page} of {pages} · {totalCount ?? 0} records
      </p>
      <button
        type="button"
        disabled={disabled || page >= pages}
        onClick={() => onChange(page + 1)}
        className={secondaryClass}
      >
        Next
      </button>
    </nav>
  )
}
export default Pagination
