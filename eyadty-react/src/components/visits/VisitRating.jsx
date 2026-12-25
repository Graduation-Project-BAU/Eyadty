import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useGetMyRatingsQuery, useSaveRatingMutation, useSaveAppointmentRatingMutation } from '../../store/api/ratingsApi'
import { getApiError } from '../../utility/apiError'
import { buttonClass } from '../../utility/styles'

export default function VisitRating({ visitId, appointmentId }) {
  const { t } = useTranslation()
  const query = useGetMyRatingsQuery()
  const [save, mutation] = useSaveRatingMutation()
  const [saveAppointment, appointmentMutation] = useSaveAppointmentRatingMutation()
  const state = appointmentId ? appointmentMutation : mutation
  const existing = query.currentData?.find(item => appointmentId ? item.appointmentId === appointmentId : item.visitId === visitId)
  const [choice, setChoice] = useState(null)
  const [saved, setSaved] = useState(false)
  if (query.error) return <button type="button" onClick={query.refetch}>{t('ratingsRetry')}</button>
  if (!query.currentData) return <p>{t('ratingsLoading')}</p>
  const stars = choice ?? existing?.stars ?? 0
  async function submit(event) {
    event.preventDefault()
    if (!stars || state.isLoading) return
    setSaved(false)
    const result = await (appointmentId ? saveAppointment({ appointmentId, stars }) : save({ visitId, stars }))
    if (!result.error) setSaved(true)
  }
  return <form onSubmit={submit} className="my-5 rounded-control border border-line p-4">
    <fieldset disabled={state.isLoading}>
      <legend className="font-semibold">{t('ratingsYourVisit')}</legend>
      <div className="my-3 flex flex-wrap gap-2" role="radiogroup" aria-label={t('ratingsYourVisit')}>
        {[1, 2, 3, 4, 5].map(value => <label key={value} className="cursor-pointer rounded-control p-1 focus-within:ring-2 focus-within:ring-primary-700">
          <input className="sr-only" type="radio" name={`rating-${appointmentId ?? visitId}`} value={value} checked={stars === value} onChange={() => { setChoice(value); setSaved(false) }} aria-label={t('ratingsStars', { count: value })} />
          <span aria-hidden="true" className={`text-3xl ${value <= stars ? 'text-amber-600' : 'text-muted'}`}>{value <= stars ? '★' : '☆'}</span>
        </label>)}
      </div>
      <button type="submit" className={buttonClass} disabled={!stars || state.isLoading}>{t('ratingsSave')}</button>
    </fieldset>
    {saved ? <p role="status">{t('ratingsSaved')}</p> : null}
    {state.error ? <p role="alert" className="text-danger">{getApiError(state.error)}</p> : null}
  </form>
}
