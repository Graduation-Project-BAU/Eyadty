import { useState } from 'react'
import { useSelector } from 'react-redux'
import { useTranslation } from 'react-i18next'
import { useGetPendingRatingsQuery } from '../../store/api/ratingsApi'
import VisitRating from '../visits/VisitRating'
import { translate } from '../../i18n/index.js'
import { secondaryClass } from '../../utility/styles'

function Invitations() {
  const { t } = useTranslation()
  const query = useGetPendingRatingsQuery(undefined, { pollingInterval: 30000, skipPollingIfUnfocused: true, refetchOnMountOrArgChange: true })
  const [dismissed, setDismissed] = useState([])
  const [editing, setEditing] = useState(null)
  const next = query.currentData?.find(item => !dismissed.includes(item.id))
  if (!next || query.error) return null
  return <section className="mb-6 rounded-panel border border-primary-100 bg-primary-50 p-5" aria-label={t('rateDoctorNow')}>
    <p className="font-semibold" role="status">{t('ratingInvitation', { doctor: translate(next.doctorName) })}</p>
    <p className="my-2 text-sm text-muted">{t('ratingTimeNote')}</p>
    <div className="flex flex-wrap gap-2"><button type="button" className={secondaryClass} onClick={() => setEditing(next.id)}>{t('rateDoctorNow')}</button><button type="button" className={secondaryClass} onClick={() => { setDismissed(items => [...items, next.id]); setEditing(null) }}>{t('ratingLater')}</button></div>
    {editing === next.id ? <VisitRating key={next.id} appointmentId={next.id} /> : null}
  </section>
}

export default function RatingInvitation() {
  const sessionId = useSelector(state => state.auth.sessionId)
  return <Invitations key={sessionId} />
}
