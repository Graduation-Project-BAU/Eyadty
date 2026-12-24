import { useTranslation } from 'react-i18next'
import { useGetDoctorRatingsQuery } from '../../store/api/ratingsApi'

export default function DoctorRating({ doctorId }) {
  const { t, i18n } = useTranslation()
  const query = useGetDoctorRatingsQuery()
  const rating = query.currentData?.find(item => item.doctorId === Number(doctorId))
  if (query.error) return <button type="button" onClick={query.refetch} className="text-sm text-muted underline">{t('ratingsRetry')}</button>
  if (!query.currentData) return <p className="text-sm text-muted">{t('ratingsLoading')}</p>
  return <p className="my-3 text-sm" aria-label={rating ? t('ratingsSummary', { average: rating.average.toFixed(1), count: rating.count }) : t('ratingsNone')}>
    <span aria-hidden="true" className="text-amber-600" dir="ltr">{'★'.repeat(Math.round(rating?.average ?? 0))}{'☆'.repeat(5 - Math.round(rating?.average ?? 0))}</span>{' '}
    {rating ? t('ratingsSummary', { average: new Intl.NumberFormat(i18n.language, { maximumFractionDigits: 1 }).format(rating.average), count: rating.count }) : t('ratingsNone')}
  </p>
}
