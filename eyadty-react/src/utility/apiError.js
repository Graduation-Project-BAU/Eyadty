export function getApiError(error, fallback = 'Something went wrong. Please try again.') {
  if (!error) return ''
  if (error.status === 'FETCH_ERROR' || error.status === 'TIMEOUT_ERROR') {
    return 'We couldn’t connect. Please check your connection and try again.'
  }
  const status = error.status === 'PARSING_ERROR' ? error.originalStatus : error.status
  if (status === 429) return 'Too many requests. Please wait and try again.'
  if (status === 503) return 'The clinic service is temporarily unavailable. Please try again shortly.'
  if (Number(status) >= 500 || error.status === 'PARSING_ERROR') return fallback
  if (typeof error.data === 'string') return error.data.trim() || fallback
  if (Array.isArray(error.data)) return error.data.map(item => item.description).filter(Boolean).join(' ') || fallback
  if (error.data?.errors) return Object.values(error.data.errors).flat().join(' ') || fallback
  return error.data?.message || fallback
}
