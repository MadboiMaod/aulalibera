import { describe, expect, it } from 'vitest'
import { distanceM, formatDistance, walkMinutes } from './geo'

describe('geo', () => {
  it('measures distances in metres', () => {
    // Piazza Maggiore → Due Torri, about 350 m
    const d = distanceM([44.4938, 11.3427], [44.4942, 11.3468])
    expect(d).toBeGreaterThan(300)
    expect(d).toBeLessThan(400)
    expect(distanceM([44.5, 11.35], [44.5, 11.35])).toBe(0)
  })

  it('formats distances', () => {
    expect(formatDistance(3)).toBe('10 m')
    expect(formatDistance(347)).toBe('350 m')
    expect(formatDistance(1530)).toBe('1,5 km')
  })

  it('estimates walking time', () => {
    expect(walkMinutes(10)).toBe(1)
    expect(walkMinutes(800)).toBe(10)
  })
})
