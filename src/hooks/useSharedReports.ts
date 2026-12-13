import { useCallback, useEffect, useState } from 'react'
import { fetchReports, sendReport, SEND_ERROR_MESSAGE, SHARED_REPORTS, type SendResult } from '../lib/api'
import type { Crowd, Report } from '../lib/crowd'

const POLL_MS = 60_000

/** `local`: shared reports are turned off and reports stay on this device. */
export type SyncStatus = 'local' | 'connecting' | 'live' | 'offline'

/** Crowd reports shared by everyone, refreshed while the page is visible. */
export function useSharedReports(enabled = SHARED_REPORTS) {
  const [reports, setReports] = useState<Record<string, Report>>({})
  const [status, setStatus] = useState<SyncStatus>(enabled ? 'connecting' : 'local')
  const [syncedAt, setSyncedAt] = useState<number | null>(null)
  const [sendError, setSendError] = useState<{ roomId: string; message: string } | null>(null)

  useEffect(() => {
    if (!enabled) return
    let controller: AbortController | null = null

    const refresh = async () => {
      if (document.visibilityState !== 'visible') return
      controller?.abort()
      controller = new AbortController()
      try {
        const fetched = await fetchReports(controller.signal)
        setReports((current) => mergeNewest(current, fetched))
        setStatus('live')
        setSyncedAt(Date.now())
      } catch (e) {
        if ((e as Error).name !== 'AbortError') setStatus('offline')
      }
    }

    refresh()
    const id = setInterval(refresh, POLL_MS)
    document.addEventListener('visibilitychange', refresh)
    window.addEventListener('online', refresh)
    return () => {
      clearInterval(id)
      document.removeEventListener('visibilitychange', refresh)
      window.removeEventListener('online', refresh)
      controller?.abort()
    }
  }, [enabled])

  const clearError = useCallback(() => setSendError(null), [])

  const submit = useCallback(async (roomId: string, crowd: Crowd): Promise<SendResult> => {
    setSendError(null)
    if (!enabled) return { ok: true, room: null }
    const result = await sendReport(roomId, crowd)
    if (result.ok) {
      const room = result.room
      if (room) setReports((r) => ({ ...r, [roomId]: room }))
      setStatus('live')
    } else {
      setSendError({ roomId, message: SEND_ERROR_MESSAGE[result.error] })
      if (result.error === 'network') setStatus('offline')
    }
    return result
  }, [enabled])

  return { reports, status, syncedAt, sendError, submit, clearError }
}

/**
 * Keeps, for each room, whichever aggregate is newer. Polls may be served from the CDN cache
 * and lag behind the fresh aggregate a report submission has just returned.
 */
export function mergeNewest(current: Record<string, Report>, fetched: Record<string, Report>) {
  const merged = { ...fetched }
  for (const [id, report] of Object.entries(current)) {
    if (!merged[id] || report.at > merged[id].at) merged[id] = report
  }
  return merged
}

/**
 * What to show for a room: the shared aggregate, unless this device has a newer report the
 * server has not counted yet (sending failed, or the answer is still on its way).
 */
export function displayedReport(shared: Report | undefined, own: Report | undefined): Report | undefined {
  if (!own) return shared
  if (!shared || own.at > shared.at) return own
  return shared
}
