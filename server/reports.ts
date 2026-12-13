import { ROOMS } from '../src/data/rooms.js'
import { aggregate } from '../src/lib/aggregate.js'
import { CROWD_OPTIONS, REPORT_TTL_MS, type Crowd } from '../src/lib/crowd.js'
import { openState } from '../src/lib/hours.js'
import type { Store } from './store.js'

/**
 * Minimum gap between two reports of the same device for the same room. Only a device's
 * latest report counts anyway, so this just keeps bursts of taps from costing writes.
 */
export const DEVICE_COOLDOWN_SEC = 20
/**
 * Per public IP. Campus Wi-Fi puts thousands of students behind a few NAT addresses, so this is
 * only a backstop on write volume: fairness comes from counting one report per device.
 */
export const IP_LIMIT = 300
const IP_WINDOW_SEC = 60 * 60
const MAX_BODY_BYTES = 1024
/**
 * Viewers mostly hit the CDN, so Redis sees about one read per region every 30 seconds.
 * Browsers must not keep their own stale copy: CDN-Cache-Control is read only by the CDN.
 */
const CACHE_HEADERS = {
  'cache-control': 'public, max-age=0, must-revalidate',
  'cdn-cache-control': 'public, s-maxage=30, stale-while-revalidate=60',
}

const DEVICE_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export interface Deps {
  store: Store
  /** Secret mixed into hashes, so stored ids cannot be traced back to devices or networks. */
  salt: string
  now?: () => number
}

export interface ReportBody {
  roomId: string
  crowd: Crowd
  deviceId: string
}

const json = (body: unknown, status = 200, headers: Record<string, string> = {}) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json', 'cache-control': 'no-store', ...headers },
  })

const error = (status: number, code: string) => json({ error: code }, status)

async function sha256(text: string) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('')
}

export function parseBody(raw: unknown): ReportBody | null {
  if (typeof raw !== 'object' || raw === null) return null
  const { roomId, crowd, deviceId } = raw as Record<string, unknown>
  if (typeof roomId !== 'string' || typeof deviceId !== 'string' || !DEVICE_ID.test(deviceId)) return null
  if (!CROWD_OPTIONS.includes(crowd as Crowd)) return null
  return { roomId, crowd: crowd as Crowd, deviceId }
}

function clientIp(req: Request) {
  return req.headers.get('x-forwarded-for')?.split(',')[0].trim() || req.headers.get('x-real-ip') || 'unknown'
}

export async function handleReports(req: Request, { store, salt, now = Date.now }: Deps): Promise<Response> {
  const t = now()

  if (req.method === 'GET') {
    const reports = aggregate(await store.recent(t - REPORT_TTL_MS), t)
    return json({ reports, generatedAt: t }, 200, CACHE_HEADERS)
  }

  if (req.method !== 'POST') return json({ error: 'method_not_allowed' }, 405, { allow: 'GET, POST' })

  if (Number(req.headers.get('content-length') ?? 0) > MAX_BODY_BYTES) return error(413, 'too_large')
  const text = await req.text()
  if (text.length > MAX_BODY_BYTES) return error(413, 'too_large')
  let raw: unknown
  try {
    raw = JSON.parse(text)
  } catch {
    return error(400, 'invalid')
  }
  const body = parseBody(raw)
  if (!body) return error(400, 'invalid')

  const room = ROOMS.find((r) => r.id === body.roomId)
  if (!room) return error(404, 'unknown_room')
  const open = openState(room, new Date(t)).kind
  if (open === 'closed' || open === 'unavailable') return error(409, 'room_closed')

  // the device cooldown comes first, so repeated taps do not eat into the shared network budget
  const device = await sha256(`${salt}:device:${body.deviceId}`)
  if (!(await store.claim(`rl:dev:${device}:${room.id}`, DEVICE_COOLDOWN_SEC))) return error(429, 'too_soon')

  const ip = await sha256(`${salt}:ip:${clientIp(req)}`)
  if ((await store.hit(`rl:ip:${ip}`, IP_WINDOW_SEC)) > IP_LIMIT) return error(429, 'rate_limited')

  await store.add({ roomId: room.id, crowd: body.crowd, device, at: t }, t - REPORT_TTL_MS)

  const reports = aggregate(await store.recent(t - REPORT_TTL_MS), t)
  return json({ room: reports[room.id] ?? null }, 201)
}
