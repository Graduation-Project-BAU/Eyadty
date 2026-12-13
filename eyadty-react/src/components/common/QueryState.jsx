import { messages, t, translate } from '../../i18n/index.js'
import { useTranslation } from 'react-i18next'
import { getApiError } from '../../utility/apiError'
import { secondaryClass } from '../../utility/styles'
import Icon from './Icon'

function QueryState({
  query,
  empty = false,
  emptyMessage = messages.noRecordsFound,
}) {
  useTranslation()
  if (query.isLoading || query.isUninitialized)
    return (
      <div role="status" aria-label={t('loadingInformation')} className="my-6 rounded-panel border border-line bg-surface p-6 sm:p-8">
        <p className="mb-5 flex items-center gap-3 text-sm text-muted"><Icon name="refresh" className="size-4 motion-safe:animate-spin" />{t('loadingInformation2')}</p>
        <div aria-hidden="true" className="space-y-3 motion-safe:animate-pulse"><div className="h-4 w-2/5 rounded bg-line/60" /><div className="h-3 w-4/5 rounded bg-line/40" /><div className="h-3 w-3/5 rounded bg-line/40" /></div>
      </div>
    )
  if (query.error)
    return (
      <div
        role="alert"
        className="my-6 space-y-4 rounded-panel border border-danger/20 bg-surface p-6"
      >
        <p className="flex items-start gap-3 text-danger"><Icon name="alert" className="mt-0.5 size-5" />
          {translate(getApiError(
            query.error,
            messages.weCouldntLoadThisInformationPleaseTryAgain,
          ))}
        </p>
        <button
          type="button"
          disabled={query.isFetching}
          onClick={query.refetch}
          className={secondaryClass}
        >{t('tryAgain')}</button>
      </div>
    )
  if (empty)
    return (
      <div
        role="status"
        className="my-6 flex flex-col items-center gap-4 rounded-panel border border-dashed border-control-border bg-surface px-6 py-12 text-center text-muted"
      >
        <span className="flex size-12 items-center justify-center rounded-control bg-primary-50 text-primary-700"><Icon name="clipboard" className="size-6" /></span>
        <p className="max-w-md leading-relaxed">{translate(emptyMessage)}</p>
      </div>
    )
  return null
}

export default QueryState
