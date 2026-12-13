import { describe, expect, it } from 'vitest'
import { aggregate, HALF_LIFE_MS, type RawReport } from './aggregate'
import { REPORT_TTL_MS } from './crowd'

const NOW = 1_800_000_000_000
const MIN = 60_000
const r = (device: string, crowd: RawReport['crowd'], ago: number, roomId = 'a'): RawReport => ({
  roomId,
  crowd,
  device,
  at: NOW - ago,
})

describe('aggregate', () => {
  it('returns nothing without reports', () => {
    expect(aggregate([], NOW)).toEqual({})
  })

  it('counts only the latest report of each device', () => {
    const result = aggregate([r('x', 'full', 5 * MIN), r('x', 'full', 4 * MIN), r('x', 'empty', 1 * MIN)], NOW)
    expect(result.a).toEqual({ crowd: 'empty', at: NOW - MIN, count: 1 })
  })

  it('lets the majority win among equally recent reports', () => {
    const result = aggregate([r('x', 'full', MIN), r('y', 'full', MIN), r('z', 'empty', MIN)], NOW)
    expect(result.a.crowd).toBe('full')
    expect(result.a.count).toBe(3)
  })

  it('weights recent reports more than old ones', () => {
    // two people said empty two half-lives ago, one says full now: the room has filled up
    const old = 2 * HALF_LIFE_MS
    const result = aggregate([r('x', 'empty', old), r('y', 'empty', old), r('z', 'full', 0)], NOW)
    expect(result.a.crowd).toBe('full')
  })

  it('ignores expired and future reports', () => {
    const result = aggregate([r('x', 'full', REPORT_TTL_MS + 1), r('y', 'full', -MIN)], NOW)
    expect(result).toEqual({})
  })

  it('keeps rooms apart', () => {
    const result = aggregate([r('x', 'full', MIN, 'a'), r('x', 'empty', MIN, 'b')], NOW)
    expect(result.a.crowd).toBe('full')
    expect(result.b.crowd).toBe('empty')
  })
})
