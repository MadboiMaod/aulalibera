import { useCallback, useEffect, useState } from 'react'
import type { Crowd } from '../lib/crowd'
import { loadState, saveState, STORAGE_KEY, type AppState } from '../lib/storage'

export function useAppState() {
  const [state, setState] = useState<AppState>(loadState)

  useEffect(() => {
    saveState(state)
  }, [state])

  // keep multiple tabs in sync
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) setState(loadState())
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const report = useCallback((roomId: string, crowd: Crowd) => {
    setState((s) => ({ ...s, reports: { ...s.reports, [roomId]: { crowd, at: Date.now() } } }))
  }, [])

  const checkIn = useCallback((roomId: string, crowd: Crowd) => {
    const at = Date.now()
    setState((s) => ({
      ...s,
      reports: { ...s.reports, [roomId]: { crowd, at } },
      checkIn: { roomId, since: at },
    }))
  }, [])

  const checkOut = useCallback(() => {
    setState((s) => ({ ...s, checkIn: null }))
  }, [])

  const toggleFavorite = useCallback((roomId: string) => {
    setState((s) => ({
      ...s,
      favorites: s.favorites.includes(roomId)
        ? s.favorites.filter((id) => id !== roomId)
        : [...s.favorites, roomId],
    }))
  }, [])

  return { state, report, checkIn, checkOut, toggleFavorite }
}
