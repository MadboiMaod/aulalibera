import { REPORT_TTL_MS, type Crowd, type Report } from './crowd.js'

/** One crowd report as stored by the server. `device` is a salted hash, never the raw id. */
export interface RawReport {
  roomId: string
  crowd: Crowd
  device: string
  at: number
}

/** A report counts half as much after this long, so the picture follows the room as it fills up. */
export const HALF_LIFE_MS = 45 * 60 * 1000

const SCORE: Record<Crowd, number> = { empty: 0, half: 0.5, full: 1 }

function bucket(score: number): Crowd {
  if (score < 1 / 3) return 'empty'
  if (score < 2 / 3) return 'half'
  return 'full'
}

/**
 * Turns raw reports into one status per room.
 *
 * Only the latest report of each device counts, so one person cannot outvote everyone by
 * tapping repeatedly. Reports are averaged with a weight that halves every `HALF_LIFE_MS`.
 */
export function aggregate(reports: RawReport[], now: number): Record<string, Report> {
  const latest = new Map<string, RawReport>()
  for (const r of reports) {
    if (now - r.at > REPORT_TTL_MS || r.at > now) continue
    const key = `${r.roomId}\n${r.device}`
    const prev = latest.get(key)
    if (!prev || r.at > prev.at) latest.set(key, r)
  }

  const rooms = new Map<string, { weight: number; score: number; at: number; count: number }>()
  for (const r of latest.values()) {
    const weight = 0.5 ** ((now - r.at) / HALF_LIFE_MS)
    const room = rooms.get(r.roomId) ?? { weight: 0, score: 0, at: 0, count: 0 }
    room.weight += weight
    room.score += weight * SCORE[r.crowd]
    room.at = Math.max(room.at, r.at)
    room.count += 1
    rooms.set(r.roomId, room)
  }

  return Object.fromEntries(
    [...rooms].map(([id, r]) => [id, { crowd: bucket(r.score / r.weight), at: r.at, count: r.count }]),
  )
}
