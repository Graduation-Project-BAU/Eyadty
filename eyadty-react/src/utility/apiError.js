import { messages, translate, translateError } from '../i18n/index.js'
export function getApiError(error, fallback = messages.somethingWentWrongPleaseTryAgain) {
  if (!error) return ''
  if (error.status === 'FETCH_ERROR' || error.status === 'TIMEOUT_ERROR') {
    return translate(messages.weCouldntConnectPleaseCheckYourConnectionAnd)
  }
  const status = error.status === 'PARSING_ERROR' ? error.originalStatus : error.status
  if (status === 429) return translate(messages.tooManyRequestsPleaseWaitAndTryAgain)
  if (status === 503) return translate(messages.theClinicServiceIsTemporarilyUnavailablePleaseTry)
  if (Number(status) >= 500 || error.status === 'PARSING_ERROR') return translate(fallback)
  if (typeof error.data === 'string') return translateError(error.data.trim() || fallback)
  if (Array.isArray(error.data)) return error.data.map(item => translateError(item.description)).filter(Boolean).join(' ') || translate(fallback)
  if (error.data?.errors) return Object.values(error.data.errors).flat().map(translateError).join(' ') || translate(fallback)
  return translateError(error.data?.message || fallback)
}
