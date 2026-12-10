import { describe, expect, it } from 'vitest'
import { parseState } from './storage'

describe('parseState', () => {
  it('drops malformed entries', () => {
    expect(
      parseState({
        reports: { a: { crowd: 'full', at: 1 }, b: { crowd: 'packed', at: 1 }, c: null },
        checkIn: { roomId: 5 },
        favorites: ['a', 3],
      }),
    ).toEqual({ reports: { a: { crowd: 'full', at: 1 } }, checkIn: null, favorites: ['a'] })
  })

  it('fills in fields missing from older versions', () => {
    expect(parseState({ reports: {}, checkIn: { roomId: 'a', since: 2 } })).toEqual({
      reports: {},
      checkIn: { roomId: 'a', since: 2 },
      favorites: [],
    })
    expect(parseState('nonsense')).toEqual({ reports: {}, checkIn: null, favorites: [] })
  })
})
