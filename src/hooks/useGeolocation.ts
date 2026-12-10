import { useCallback, useEffect, useRef, useState } from 'react'
import type { LatLng } from '../lib/geo'

export type GeoStatus = 'idle' | 'locating' | 'ok' | 'denied' | 'unavailable'

/**
 * The user's position, only after they ask for it. It stays on the device:
 * it is used to sort rooms by distance and is never stored or sent.
 */
export function useGeolocation() {
  const [status, setStatus] = useState<GeoStatus>('idle')
  const [position, setPosition] = useState<LatLng | null>(null)
  const watchId = useRef<number | null>(null)

  const locate = useCallback(() => {
    if (!('geolocation' in navigator)) {
      setStatus('unavailable')
      return
    }
    if (watchId.current !== null) return
    setStatus('locating')
    watchId.current = navigator.geolocation.watchPosition(
      (p) => {
        setPosition([p.coords.latitude, p.coords.longitude])
        setStatus('ok')
      },
      (err) => {
        if (watchId.current !== null) navigator.geolocation.clearWatch(watchId.current)
        watchId.current = null
        setStatus(err.code === err.PERMISSION_DENIED ? 'denied' : 'unavailable')
      },
      { enableHighAccuracy: false, maximumAge: 60_000, timeout: 15_000 },
    )
  }, [])

  useEffect(
    () => () => {
      if (watchId.current !== null) navigator.geolocation.clearWatch(watchId.current)
    },
    [],
  )

  return { status, position, locate }
}
