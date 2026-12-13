import { beforeEach, describe, expect, it } from 'vitest'
import { DEVICE_COOLDOWN_SEC, handleReports, IP_LIMIT } from './reports.js'
import { MemoryStore } from './store.js'

// Wednesday 9 December 2026, 10:00 in Bologna: Palazzo Paleotti is open
const OPEN = Date.UTC(2026, 11, 9, 9, 0)
// the same day at 03:00: everything is closed
const NIGHT = Date.UTC(2026, 11, 9, 2, 0)

const DEVICE_A = '11111111-1111-4111-8111-111111111111'
const DEVICE_B = '22222222-2222-4222-8222-222222222222'

let clock: number
let store: MemoryStore
const deps = () => ({ store, salt: 'test', now: () => clock })

const post = (body: unknown, ip = '1.2.3.4') =>
  handleReports(
    new Request('http://x/api/reports', {
      method: 'POST',
      headers: { 'x-forwarded-for': ip },
      body: typeof body === 'string' ? body : JSON.stringify(body),
    }),
    deps(),
  )

const get = () => handleReports(new Request('http://x/api/reports'), deps())

beforeEach(() => {
  clock = OPEN
  store = new MemoryStore(() => clock)
})

describe('POST /api/reports', () => {
  it('stores a report and returns the room aggregate', async () => {
    const res = await post({ roomId: 'paleotti', crowd: 'full', deviceId: DEVICE_A })
    expect(res.status).toBe(201)
    expect(await res.json()).toEqual({ room: { crowd: 'full', at: OPEN, count: 1 } })
  })

  it('never stores the raw device id', async () => {
    await post({ roomId: 'paleotti', crowd: 'full', deviceId: DEVICE_A })
    const [stored] = await store.recent(0)
    expect(stored.device).not.toContain(DEVICE_A)
    expect(stored.device).toMatch(/^[0-9a-f]{64}$/)
  })

  it.each([
    ['not json', 'nope'],
    ['unknown crowd', { roomId: 'paleotti', crowd: 'packed', deviceId: DEVICE_A }],
    ['bad device id', { roomId: 'paleotti', crowd: 'full', deviceId: 'abc' }],
    ['missing fields', { roomId: 'paleotti' }],
  ])('rejects %s', async (_, body) => {
    expect((await post(body)).status).toBe(400)
  })

  it('rejects unknown rooms', async () => {
    expect((await post({ roomId: 'nope', crowd: 'full', deviceId: DEVICE_A })).status).toBe(404)
  })

  it('rejects reports for closed rooms', async () => {
    clock = NIGHT
    expect((await post({ roomId: 'paleotti', crowd: 'full', deviceId: DEVICE_A })).status).toBe(409)
  })

  it('rejects unavailable rooms', async () => {
    expect((await post({ roomId: 'ranzani', crowd: 'full', deviceId: DEVICE_A })).status).toBe(409)
  })

  it('lets a device report a room again only after the cooldown', async () => {
    const body = { roomId: 'paleotti', crowd: 'full', deviceId: DEVICE_A }
    expect((await post(body)).status).toBe(201)
    expect((await post(body)).status).toBe(429)
    clock += DEVICE_COOLDOWN_SEC * 1000 + 1
    expect((await post({ ...body, crowd: 'empty' })).status).toBe(201)
  })

  it('limits reports per network', async () => {
    const rooms = ['paleotti', 'irnerio', 'petroni', 'berti-pichat', 'baricentro', 'azzo-gardino']
    let last = 0
    for (let i = 0; i <= IP_LIMIT; i++) {
      const deviceId = `${String(i).padStart(8, '0')}-0000-4000-8000-000000000000`
      last = (await post({ roomId: rooms[i % rooms.length], crowd: 'half', deviceId })).status
    }
    expect(last).toBe(429)
  })
})

describe('GET /api/reports', () => {
  it('returns aggregates for every reported room and can be cached', async () => {
    await post({ roomId: 'paleotti', crowd: 'full', deviceId: DEVICE_A })
    await post({ roomId: 'paleotti', crowd: 'full', deviceId: DEVICE_B }, '5.6.7.8')
    const res = await get()
    expect(res.headers.get('cdn-cache-control')).toContain('s-maxage')
    expect(res.headers.get('cache-control')).not.toContain('stale')
    expect((await res.json()).reports.paleotti).toEqual({ crowd: 'full', at: OPEN, count: 2 })
  })

  it('rejects other methods', async () => {
    const res = await handleReports(new Request('http://x/api/reports', { method: 'DELETE' }), deps())
    expect(res.status).toBe(405)
  })
})
