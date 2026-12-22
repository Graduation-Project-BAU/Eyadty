import { useCallback, useEffect, useRef, useState } from 'react'
import { locationErrorKey, validCoordinates } from '../utility/location.js'

export default function useUserLocation() {
  const [state, setState] = useState({
    position: null,
    pending: false,
    error: null,
  })
  const generation = useRef(0)
  useEffect(
    () => () => {
      generation.current += 1
    },
    [],
  )
  const clear = useCallback(() => {
    generation.current += 1
    setState({ position: null, pending: false, error: null })
  }, [])
  const locate = useCallback(() => {
    const request = ++generation.current
    if (!globalThis.isSecureContext) {
      setState({
        position: null,
        pending: false,
        error: 'locationRequiresHttps',
      })
      return
    }
    if (!navigator.geolocation) {
      setState({ position: null, pending: false, error: 'locationUnsupported' })
      return
    }
    setState({ position: null, pending: true, error: null })
    try {
      navigator.geolocation.getCurrentPosition(
        (result) => {
          if (generation.current !== request) return
          const position = {
            latitude: result.coords.latitude,
            longitude: result.coords.longitude,
            accuracy: result.coords.accuracy,
            timestamp: result.timestamp,
          }
          setState(
            validCoordinates(position)
              ? { position, pending: false, error: null }
              : {
                  position: null,
                  pending: false,
                  error: 'locationUnavailable',
                },
          )
        },
        (error) => {
          if (generation.current === request)
            setState({
              position: null,
              pending: false,
              error: locationErrorKey(error),
            })
        },
        { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 },
      )
    } catch {
      if (generation.current === request)
        setState({
          position: null,
          pending: false,
          error: 'locationUnavailable',
        })
    }
  }, [])
  return { ...state, locate, clear }
}
