import { describe, expect, it } from 'vitest'
import type { Room } from '../data/rooms'
import { bolognaTime, openLabel, openState, opensLateToday, weeklyHours } from './hours'

const room = (patch: Partial<Room> = {}): Room => ({
  id: 'test',
  name: 'Test',
  address: 'Via Test 1',
  position: [44.5, 11.35],
  hours: [
    { days: [1, 2, 3, 4, 5], from: '09:00', to: '24:00' },
    { days: [6], from: '09:30', to: '19:00' },
  ],
  ...patch,
})

// 2026-12-09 is a Wednesday; in December Bologna is at UTC+1
const at = (iso: string) => new Date(`${iso}+01:00`)

describe('bolognaTime', () => {
  it('reads the clock in Europe/Rome, not in the device time zone', () => {
    expect(bolognaTime(new Date('2026-12-09T23:30:00Z'))).toEqual({ day: 4, minutes: 30 })
  })

  it('follows summer time', () => {
    expect(bolognaTime(new Date('2026-07-01T10:00:00Z')).minutes).toBe(12 * 60)
  })
})

describe('openState', () => {
  it('is open inside a slot', () => {
    expect(openState(room(), at('2026-12-09T10:00'))).toEqual({ kind: 'open', closesAt: '24:00', minutesLeft: 840 })
  })

  it('is closed at the exact closing time', () => {
    const state = openState(room(), at('2026-12-12T19:00'))
    expect(state).toMatchObject({ kind: 'closed', opensAt: '9:00', opensDay: 'lun' })
  })

  it('opens later today', () => {
    expect(openState(room(), at('2026-12-09T08:00'))).toEqual({
      kind: 'closed',
      opensAt: '9:00',
      opensDay: undefined,
      minutesUntil: 60,
    })
  })

  it('opens tomorrow', () => {
    expect(openState(room(), at('2026-12-11T23:59')).kind).toBe('open')
    expect(openState(room(), at('2026-12-12T08:00'))).toMatchObject({ opensAt: '9:30', opensDay: undefined })
    expect(openState(room({ hours: [{ days: [4], from: '10:00', to: '12:00' }] }), at('2026-12-09T13:00'))).toMatchObject({
      opensDay: 'domani',
    })
  })

  it('handles rooms that close with their building', () => {
    const mensa = room({ hours: [{ days: [1, 2, 3, 4, 5], from: '15:00' }] })
    expect(openState(mensa, at('2026-12-09T16:00'))).toEqual({ kind: 'open' })
    expect(openLabel(openState(mensa, at('2026-12-09T16:00')))).toBe("Aperta · fino alla chiusura dell'edificio")
    expect(openState(mensa, at('2026-12-09T10:00'))).toMatchObject({ kind: 'closed', opensAt: '15:00', minutesUntil: 300 })
    expect(openState(mensa, at('2026-12-12T16:00'))).toMatchObject({ kind: 'closed', opensDay: 'lun' })
    expect(opensLateToday(mensa, at('2026-12-09T16:00'))).toBe(false)
    expect(weeklyHours(mensa)[0]).toMatchObject({ days: 'Lun–Ven', hours: 'dalle 15:00*' })
  })

  it('handles unavailable rooms and rooms without hours', () => {
    expect(openState(room({ unavailable: true })).kind).toBe('unavailable')
    expect(openState(room({ hours: [] })).kind).toBe('unknown')
  })
})

describe('openLabel', () => {
  it('flags rooms closing soon', () => {
    expect(openLabel(openState(room(), at('2026-12-12T18:40')))).toBe('Aperta · chiude tra 20 min')
    expect(openLabel(openState(room(), at('2026-12-12T12:00')))).toBe('Aperta · chiude alle 19:00')
  })
})

describe('opensLateToday', () => {
  it('is true only when today closes at 21:00 or later', () => {
    expect(opensLateToday(room(), at('2026-12-09T08:00'))).toBe(true)
    expect(opensLateToday(room(), at('2026-12-12T08:00'))).toBe(false)
    expect(opensLateToday(room({ unavailable: true }), at('2026-12-09T08:00'))).toBe(false)
  })
})

describe('weeklyHours', () => {
  it('groups consecutive days with the same hours', () => {
    expect(weeklyHours(room())).toEqual([
      { days: 'Lun–Ven', hours: '9:00–24:00', includes: [1, 2, 3, 4, 5] },
      { days: 'Sab', hours: '9:30–19:00', includes: [6] },
      { days: 'Dom', hours: 'Chiusa', includes: [0] },
    ])
  })
})
