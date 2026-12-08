import { getApiError } from '../../utility/apiError'
import { secondaryClass } from '../../utility/styles'

function QueryState({
  query,
  empty = false,
  emptyMessage = 'No records found.',
}) {
  if (query.isLoading || query.isUninitialized)
    return (
      <p role="status" className="py-8 text-muted">
        Loading…
      </p>
    )
  if (query.error)
    return (
      <div
        role="alert"
        className="my-6 space-y-4 rounded-control border border-line p-5"
      >
        <p className="text-danger">
          {getApiError(
            query.error,
            'We couldn’t load this information. Please try again.',
          )}
        </p>
        <button
          type="button"
          disabled={query.isFetching}
          onClick={query.refetch}
          className={secondaryClass}
        >
          Try again
        </button>
      </div>
    )
  if (empty)
    return (
      <p
        role="status"
        className="my-6 rounded-panel border border-line p-8 text-muted"
      >
        {emptyMessage}
      </p>
    )
  return null
}

export default QueryState
