import { useEffect, useState } from 'react'
import { validCoordinates } from '../utility/location'
import { routeUrl, parseRoutes } from '../utility/routing'

let nextRequestAt = 0
export default function useClinicRoutes(origin, destination, mode) {
  const [result, setResult] = useState({ key: null, routes: [], error: null })
  const [attempt, setAttempt] = useState(0)
  const key =
    validCoordinates(origin) && validCoordinates(destination)
      ? `${origin.latitude},${origin.longitude}:${destination.latitude},${destination.longitude}:${mode}:${attempt}`
      : null
  useEffect(() => {
    if (!key) return
    let active = true
    const controller = new AbortController()
    const delay = Math.max(0, nextRequestAt - Date.now())
    nextRequestAt = Date.now() + delay + 1100
    const timeout = setTimeout(() => controller.abort(), delay + 20000)
    const timer = setTimeout(async () => {
      try {
        const [from, to, travel] = key.split(':')
        const [latitude, longitude] = from.split(',').map(Number)
        const [endLatitude, endLongitude] = to.split(',').map(Number)
        const url = routeUrl(
          { latitude, longitude },
          { latitude: endLatitude, longitude: endLongitude },
          travel,
          import.meta.env.VITE_ROUTING_BASE_URL ||
            'https://routing.openstreetmap.de',
        )
        const response = await fetch(url, {
          signal: controller.signal,
          credentials: 'omit',
        })
        if (!response.ok) throw new Error('Routing unavailable')
        const routes = parseRoutes(await response.json())
        if (active)
          setResult({
            key,
            routes,
            error: routes.length ? null : 'locationNoRoadRoute',
          })
      } catch {
        if (active)
          setResult({ key, routes: [], error: 'locationRouteUnavailable' })
      } finally {
        clearTimeout(timeout)
      }
    }, delay)
    return () => {
      active = false
      clearTimeout(timer)
      clearTimeout(timeout)
      controller.abort()
    }
  }, [key])
  return {
    key,
    routes: result.key === key ? result.routes : [],
    error: result.key === key ? result.error : null,
    pending: Boolean(key && result.key !== key),
    retry: () => setAttempt((value) => value + 1),
    clear: () => {
      setResult({ key: null, routes: [], error: null })
      setAttempt((value) => value + 1)
    },
  }
}
