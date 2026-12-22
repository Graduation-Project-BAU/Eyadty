import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import 'leaflet/dist/leaflet.css'
import './ClinicMap.css'

export default function ClinicMap({ destination, position, hospitalName }) {
  const { t } = useTranslation()
  const container = useRef(null)
  const [error, setError] = useState(null)
  const latitude = destination.latitude
  const longitude = destination.longitude
  const userLatitude = position?.latitude
  const userLongitude = position?.longitude
  const accuracy = position?.accuracy
  useEffect(() => {
    let cancelled = false
    let map
    import('leaflet')
      .then(({ default: L }) => {
        if (cancelled) return
        setError(null)
        map = L.map(container.current, { scrollWheelZoom: false }).setView(
          [latitude, longitude],
          16,
        )
        L.tileLayer(
          import.meta.env.VITE_MAP_TILE_URL ||
            'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
          {
            maxZoom: 19,
            attribution:
              import.meta.env.VITE_MAP_ATTRIBUTION ||
              '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
          },
        )
          .on('tileerror', () => {
            if (!cancelled) setError('locationTilesUnavailable')
          })
          .addTo(map)
        const label = (text) => {
          const node = document.createElement('span')
          node.textContent = text
          return node
        }
        L.circleMarker([latitude, longitude], {
          radius: 12,
          color: '#ffffff',
          weight: 3,
          fillColor: '#116d5b',
          fillOpacity: 1,
        })
          .addTo(map)
          .bindTooltip(label(hospitalName), {
            permanent: true,
            direction: 'top',
          })
        if (userLatitude != null && userLongitude != null) {
          const user = [userLatitude, userLongitude]
          L.circleMarker(user, {
            radius: 9,
            color: '#ffffff',
            weight: 3,
            fillColor: '#2563eb',
            fillOpacity: 1,
          })
            .addTo(map)
            .bindTooltip(label(t('locationYou')), {
              permanent: true,
              direction: 'bottom',
            })
          if (Number.isFinite(accuracy) && accuracy > 0)
            L.circle(user, {
              radius: Math.min(accuracy, 50000),
              color: '#2563eb',
              weight: 1,
              fillOpacity: 0.08,
            }).addTo(map)
          L.polyline([user, [latitude, longitude]], {
            color: '#2563eb',
            weight: 2,
            dashArray: '7 9',
          })
            .addTo(map)
            .bindTooltip(label(t('locationLineLegend')))
          map.fitBounds([user, [latitude, longitude]], {
            padding: [45, 65],
            maxZoom: 16,
          })
        }
        const observer = new ResizeObserver(() => map.invalidateSize())
        observer.observe(container.current)
        map.on('unload', () => observer.disconnect())
      })
      .catch(() => {
        if (!cancelled) setError('locationMapUnavailable')
      })
    return () => {
      cancelled = true
      map?.remove()
    }
  }, [
    latitude,
    longitude,
    userLatitude,
    userLongitude,
    accuracy,
    hospitalName,
    t,
  ])
  return (
    <figure className="min-w-0 overflow-hidden rounded-panel border border-line bg-surface">
      <div
        ref={container}
        role="region"
        aria-label={t('locationMapLabel')}
        className="clinic-location-map"
      />
      <figcaption className="space-y-2 p-4 text-sm text-muted">
        <p>{t(position ? 'locationLineLegend' : 'locationMapLegend')}</p>
        {error ? <p role="status">{t(error)}</p> : null}
        <p>
          <a
            href="https://www.openstreetmap.org/fixthemap"
            target="_blank"
            rel="noopener noreferrer"
            className="underline"
          >
            {t('locationReportMap')}
          </a>
        </p>
      </figcaption>
    </figure>
  )
}
