import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useGetClinicLocationQuery } from '../../store/api/clinicApi'
import useUserLocation from '../../hooks/useUserLocation'
import useClinicRoutes from '../../hooks/useClinicRoutes'
import ClinicMap from '../../components/location/ClinicMap'
import Page from '../../components/common/Page'
import QueryState from '../../components/common/QueryState'
import { directionsUrl, validCoordinates } from '../../utility/location'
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
  const routing = useClinicRoutes(user.position, destination, mode)
  const [selection, setSelection] = useState({ key: null, index: 0 })
  const routeIndex = selection.key === routing.key ? selection.index : 0
  const route = routing.routes[routeIndex]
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
          route={route}
        />
        <section className={panelClass} aria-labelledby="clinic-location-name">
          <h2 id="clinic-location-name" className="text-xl font-semibold">
            {name}
          </h2>
          <p className="mt-3 text-muted">{address}</p>
          <p className="mt-4 text-sm text-muted">
            {t('locationRoutingConsent')}
          </p>
          <div className="my-6 space-y-3">
            <button
              type="button"
              onClick={() => { routing.clear(); user.locate() }}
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
                onClick={() => { routing.clear(); user.clear() }}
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
              {routing.pending ? <p>{t('locationRouting')}</p> : null}
              {routing.error ? (
                <div>
                  <p>{t(routing.error)}</p>
                  <button
                    type="button"
                    className={secondaryClass}
                    onClick={routing.retry}
                  >
                    {t('locationRouteRetry')}
                  </button>
                </div>
              ) : null}
              {route ? (
                <>
                  <p className="font-semibold">
                    {t(
                      mode === 'walking'
                        ? 'locationWalkingRoute'
                        : 'locationDrivingRoute',
                    )}
                  </p>
                  <p className="font-semibold">
                    {t('locationRoadSummary', {
                      distance: number(route.distance / 1000),
                      minutes: number(
                        Math.max(1, Math.ceil(route.duration / 60)),
                      ),
                    })}
                  </p>
                  {Number.isFinite(user.position.accuracy) ? (
                    <p className="mt-2 text-sm text-muted">
                      {t('locationAccuracy', {
                        accuracy: number(user.position.accuracy),
                      })}
                    </p>
                  ) : null}
                  <p className="mt-2 text-sm text-muted">
                    {t('locationRouteEstimate')}
                  </p>
                </>
              ) : null}
            </div>
          </div>
          {routing.routes.length > 1 ? (
            <fieldset className="mb-5 space-y-2">
              <legend className="mb-2 font-semibold">
                {t('locationRouteChoices')}
              </legend>
              {routing.routes.map((candidate, index) => (
                <button
                  key={index}
                  type="button"
                  aria-pressed={routeIndex === index}
                  onClick={() => setSelection({ key: routing.key, index })}
                  className={`${routeIndex === index ? buttonClass : secondaryClass} w-full`}
                >
                  {t(
                    index === 0
                      ? 'locationSuggestedRoute'
                      : 'locationAlternativeRoute',
                    { index: index + 1 },
                  )}{' '}
                  ·{' '}
                  {t('locationRoadSummary', {
                    distance: number(candidate.distance / 1000),
                    minutes: number(
                      Math.max(1, Math.ceil(candidate.duration / 60)),
                    ),
                  })}
                </button>
              ))}
            </fieldset>
          ) : null}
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
