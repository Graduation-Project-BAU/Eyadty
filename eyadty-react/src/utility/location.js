export function validCoordinates(point) {
  return Boolean(
    point &&
      Number.isFinite(point.latitude) &&
      Number.isFinite(point.longitude) &&
      Math.abs(point.latitude) <= 90 &&
      Math.abs(point.longitude) <= 180,
  )
}

export function distanceKm(origin, destination) {
  if (!validCoordinates(origin) || !validCoordinates(destination)) return null
  const radians = (degrees) => (degrees * Math.PI) / 180
  const lat = radians(destination.latitude - origin.latitude)
  const lng = radians(destination.longitude - origin.longitude)
  const a =
    Math.sin(lat / 2) ** 2 +
    Math.cos(radians(origin.latitude)) *
      Math.cos(radians(destination.latitude)) *
      Math.sin(lng / 2) ** 2
  return 6371.0088 * 2 * Math.asin(Math.sqrt(Math.min(1, Math.max(0, a))))
}

export function directionsUrl(destination, origin, travelMode = 'driving') {
  if (!validCoordinates(destination)) return null
  const url = new URL('https://www.google.com/maps/dir/')
  url.searchParams.set('api', '1')
  url.searchParams.set(
    'destination',
    `${destination.latitude},${destination.longitude}`,
  )
  url.searchParams.set(
    'travelmode',
    travelMode === 'walking' ? 'walking' : 'driving',
  )
  if (validCoordinates(origin))
    url.searchParams.set('origin', `${origin.latitude},${origin.longitude}`)
  return url.href
}

export function locationErrorKey(error) {
  return (
    {
      1: 'locationPermissionDenied',
      2: 'locationUnavailable',
      3: 'locationTimeout',
    }[error?.code] ?? 'locationUnavailable'
  )
}
