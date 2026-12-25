import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { useGetDoctorsQuery } from '../../store/api/doctorsApi'
import { useGetDoctorRatingsQuery } from '../../store/api/ratingsApi'
import DoctorCard from '../doctor/DoctorCard'
import QueryState from '../common/QueryState'
import { selectTopDoctors } from '../../utility/topDoctors'
import { secondaryClass } from '../../utility/styles'

const refreshOptions = { pollingInterval: 60000, skipPollingIfUnfocused: true }

export default function HomeTopDoctors() {
  const { t } = useTranslation()
  const doctors = useGetDoctorsQuery(undefined, refreshOptions)
  const ratings = useGetDoctorRatingsQuery(undefined, refreshOptions)
  const ready = doctors.currentData && ratings.currentData && !doctors.error && !ratings.error
  const top = ready ? selectTopDoctors(doctors.currentData, ratings.currentData) : []
  const waiting = doctors.error || !doctors.currentData ? doctors : ratings
  return <section aria-labelledby="home-top-doctors-heading" className="border-t border-line pt-7 sm:pt-9">
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h2 data-home-reveal id="home-top-doctors-heading" className="text-3xl sm:text-4xl">{t('topDoctorsTitle')}</h2>
        <p data-home-reveal="1" className="mt-2 max-w-xl text-muted">{t('topDoctorsDescription')}</p>
      </div>
      <Link to="/doctors" className={secondaryClass}>{t('allDoctors')}</Link>
    </div>
    <div className="mt-5" aria-busy={doctors.isFetching || ratings.isFetching}>
      {!ready ? <QueryState query={waiting} /> : !top.length ? <p role="status" className="rounded-panel border border-line bg-surface p-6 text-muted">{t('topDoctorsEmpty')}</p> : <>
        {top[0].rating.isDemo ? <p role="status" className="mb-4 text-sm text-muted">{t('topDoctorsDemo')}</p> : null}
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {top.map(({ doctor }, index) => <li key={doctor.id} data-home-reveal={index} className="min-w-0"><DoctorCard doctor={doctor} headingAs="h3" /></li>)}
        </ul>
      </>}
    </div>
  </section>
}
