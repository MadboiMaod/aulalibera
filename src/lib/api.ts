import type { Crowd, Report } from './crowd'

const ENDPOINT = '/api/reports'

/**
 * Shared reports are a prototype, off unless the build sets VITE_SHARED_REPORTS=true.
 * Without it every report stays on this device and the app makes no network calls for them.
 */
export const SHARED_REPORTS = import.meta.env.VITE_SHARED_REPORTS === 'true'
const DEVICE_KEY = 'aulalibera:device'

/**
 * Anonymous id that lets the server count one vote per device. It is random, never leaves
 * the browser except in report requests, and the server only stores a salted hash of it.
 */
export function deviceId(): string {
  try {
    const existing = localStorage.getItem(DEVICE_KEY)
    if (existing) return existing
    const id = crypto.randomUUID()
    localStorage.setItem(DEVICE_KEY, id)
    return id
  } catch {
    return crypto.randomUUID()
  }
}

export type SendError = 'too_soon' | 'rate_limited' | 'room_closed' | 'network'

export type SendResult = { ok: true; room: Report | null } | { ok: false; error: SendError }

export async function fetchReports(signal?: AbortSignal): Promise<Record<string, Report>> {
  const res = await fetch(ENDPOINT, { signal, cache: 'no-cache' })
  if (!res.ok) throw new Error(`reports: ${res.status}`)
  const body: { reports: Record<string, Report> } = await res.json()
  return body.reports
}

export async function sendReport(roomId: string, crowd: Crowd): Promise<SendResult> {
  try {
    const res = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ roomId, crowd, deviceId: deviceId() }),
    })
    if (res.ok) return { ok: true, ...(await res.json()) }
    const { error } = await res.json().catch(() => ({ error: 'network' }))
    const known: SendError[] = ['too_soon', 'rate_limited', 'room_closed']
    return { ok: false, error: known.includes(error) ? error : 'network' }
  } catch {
    return { ok: false, error: 'network' }
  }
}

export const SEND_ERROR_MESSAGE: Record<SendError, string> = {
  too_soon: 'Hai appena inviato una segnalazione per questa sala: aspetta qualche secondo.',
  rate_limited: 'Troppe segnalazioni da questa rete. Riprova più tardi.',
  room_closed: 'La sala risulta chiusa: la segnalazione non è stata inviata.',
  network: 'Segnalazione salvata solo su questo dispositivo: il server non è raggiungibile.',
}
