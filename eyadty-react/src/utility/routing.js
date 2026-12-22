import { validCoordinates } from './location.js'

export function routeUrl(
  origin,
  destination,
  mode = 'driving',
  base = 'https://routing.openstreetmap.de',
) {
  if (!validCoordinates(origin) || !validCoordinates(destination))
    throw new Error('Invalid coordinates')
  const service = mode === 'walking' ? 'foot' : 'car'
  const url = new URL(
    `${base.replace(/\/$/, '')}/routed-${service}/route/v1/driving/${origin.longitude},${origin.latitude};${destination.longitude},${destination.latitude}`,
  )
  if (url.protocol !== 'https:') throw new Error('Routing requires HTTPS')
  url.search = new URLSearchParams({
    alternatives: 'true',
    overview: 'full',
    geometries: 'geojson',
    steps: 'false',
    radiuses: '1000;1000',
  })
  return url.href
}

export function parseRoutes(data) {
  if (data?.code !== 'Ok' || !Array.isArray(data.routes)) return []
  return data.routes
    .filter(
      (route) =>
        Number.isFinite(route.distance) &&
        route.distance >= 0 &&
        Number.isFinite(route.duration) &&
        route.duration >= 0 &&
        route.geometry?.type === 'LineString' &&
        Array.isArray(route.geometry.coordinates) &&
        route.geometry.coordinates.length >= 2 &&
        route.geometry.coordinates.length <= 100000 &&
        route.geometry.coordinates.every(
          (point) =>
            Array.isArray(point) &&
            validCoordinates({ latitude: point[1], longitude: point[0] }),
        ),
    )
    .map((route) => ({
      distance: route.distance,
      duration: route.duration,
      points: route.geometry.coordinates.map(([lng, lat]) => [lat, lng]),
    }))
    .sort((a, b) => a.duration - b.duration || a.distance - b.distance)
    .slice(0, 3)
}
