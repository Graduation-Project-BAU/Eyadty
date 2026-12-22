import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useGetClinicLocationQuery } from '../../store/api/clinicApi'
import useUserLocation from '../../hooks/useUserLocation'
import ClinicMap from '../../components/location/ClinicMap'
import Page from '../../components/common/Page'
import QueryState from '../../components/common/QueryState'
import {
  directionsUrl,
  distanceKm,
  validCoordinates,
} from '../../utility/location'
import {
  buttonClass,
  secondaryClass,
  inputClass,
  panelClass,
} from '../../utility/styles'

export default function ClinicLocation() {
  const { t, i18n } = useTranslation()
  const query = useGetClinicLocationQuery()
  const user = useUserLocation()
  const [mode, setMode] = useState('driving')
  const destination = query.currentData
  if (!destination || query.error)
    return (
      <Page title={t('locationTitle')}>
        <QueryState query={query} />
      </Page>
    )
  if (!validCoordinates(destination))
    return (
      <Page title={t('locationTitle')}>
        <p role="alert">{t('locationInvalidDestination')}</p>
      </Page>
    )
  const arabic = i18n.resolvedLanguage === 'ar'
  const name = arabic ? destination.nameAr : destination.nameEn
  const address = arabic ? destination.addressAr : destination.addressEn
  const distance = distanceKm(user.position, destination)
  const number = (value) =>
    new Intl.NumberFormat(arabic ? 'ar-JO' : 'en-GB', {
      maximumFractionDigits: 1,
    }).format(value)
  return (
    <Page title={t('locationTitle')} description={t('locationIntro')}>
      {destination.isDemonstration ? (
        <p className="mb-6 rounded-control border border-line bg-primary-50 p-4 text-primary-800">
          {t('locationDemo')}
        </p>
      ) : null}
      <div className="grid min-w-0 gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(280px,360px)]">
        <ClinicMap
          destination={destination}
          position={user.position}
          hospitalName={name}
        />
        <section className={panelClass} aria-labelledby="clinic-location-name">
          <h2 id="clinic-location-name" className="text-xl font-semibold">
            {name}
          </h2>
          <p className="mt-3 text-muted">{address}</p>
          <div className="my-6 space-y-3">
            <button
              type="button"
              onClick={user.locate}
              disabled={user.pending}
              className={`${secondaryClass} w-full`}
            >
              {t(
                user.pending
                  ? 'locationLocating'
                  : user.position
                    ? 'locationRefresh'
                    : 'locationLocate',
              )}
            </button>
            {user.position || user.pending ? (
              <button
                type="button"
                onClick={user.clear}
                className={`${secondaryClass} w-full`}
              >
                {t('locationClear')}
              </button>
            ) : null}
            <div role="status" aria-live="polite">
              {user.pending ? <p>{t('locationWaiting')}</p> : null}
              {user.error ? (
                <p className="text-danger">{t(user.error)}</p>
              ) : null}
              {distance != null ? (
                <>
                  <p className="font-semibold">
                    {t('locationDistance', { distance: number(distance) })}
                  </p>
                  {Number.isFinite(user.position.accuracy) ? (
                    <p className="mt-2 text-sm text-muted">
                      {t('locationAccuracy', {
                        accuracy: number(user.position.accuracy),
                      })}
                    </p>
                  ) : null}
                  <p className="mt-2 text-sm text-muted">
                    {t('locationDistanceNote')}
                  </p>
                </>
              ) : null}
            </div>
          </div>
          <label
            htmlFor="clinic-travel-mode"
            className="mb-2 block font-semibold"
          >
            {t('locationTravelMode')}
          </label>
          <select
            id="clinic-travel-mode"
            className={inputClass}
            value={mode}
            onChange={(event) => setMode(event.target.value)}
          >
            <option value="driving">{t('locationDriving')}</option>
            <option value="walking">{t('locationWalking')}</option>
          </select>
          <a
            href={directionsUrl(destination, user.position, mode)}
            target="_blank"
            rel="noopener noreferrer"
            className={`${buttonClass} mt-4 w-full`}
          >
            {t('locationDirections')}
          </a>
          <p className="mt-3 text-sm text-muted">
            {t(user.position ? 'locationExternalSharing' : 'locationFallback')}
          </p>
        </section>
      </div>
      <p className="mt-5 text-sm leading-relaxed text-muted">
        {t('locationPrivacy')}
      </p>
    </Page>
  )
}
