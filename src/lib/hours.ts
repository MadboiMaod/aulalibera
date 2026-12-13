import type { Day, Room } from '../data/rooms.js'

const DAY_SHORT = ['Dom', 'Lun', 'Mar', 'Mer', 'Gio', 'Ven', 'Sab']
/** Week order for display: Monday first. */
const WEEK: Day[] = [1, 2, 3, 4, 5, 6, 0]
const WEEKDAY_INDEX: Record<string, Day> = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }

/** A room closing within this many minutes is flagged as closing soon. */
export const CLOSING_SOON_MIN = 30
/** Rooms open until at least this time count as "open late". */
const LATE_FROM = 21 * 60

const toMinutes = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number)
  return h * 60 + m
}

const fmt = (hhmm: string) => hhmm.replace(/^0/, '')

const romeClock = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Europe/Rome',
  weekday: 'short',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
})

/** Day of week and minutes since midnight in Bologna, whatever the device time zone. */
export function bolognaTime(date: Date): { day: Day; minutes: number } {
  const parts = Object.fromEntries(romeClock.formatToParts(date).map((p) => [p.type, p.value]))
  return { day: WEEKDAY_INDEX[parts.weekday], minutes: Number(parts.hour) * 60 + Number(parts.minute) }
}

function slotsOn(room: Room, day: Day) {
  return room.hours.filter((s) => s.days.includes(day))
}

export type OpenState =
  /** `closesAt` is missing when the room closes with its building, at no fixed time. */
  | { kind: 'open'; closesAt?: string; minutesLeft?: number }
  | { kind: 'closed'; opensAt?: string; opensDay?: string; minutesUntil?: number }
  | { kind: 'unavailable' }
  | { kind: 'unknown' }

export function openState(room: Room, date = new Date()): OpenState {
  if (room.unavailable) return { kind: 'unavailable' }
  if (room.hours.length === 0) return { kind: 'unknown' }

  const { day, minutes } = bolognaTime(date)

  for (const slot of slotsOn(room, day)) {
    if (minutes < toMinutes(slot.from)) continue
    if (!slot.to) return { kind: 'open' }
    const to = toMinutes(slot.to)
    if (minutes < to) return { kind: 'open', closesAt: fmt(slot.to), minutesLeft: to - minutes }
  }

  // next opening: later today, then the following days
  for (let offset = 0; offset < 7; offset++) {
    const d = ((day + offset) % 7) as Day
    const next = slotsOn(room, d)
      .filter((s) => offset > 0 || toMinutes(s.from) > minutes)
      .sort((a, b) => toMinutes(a.from) - toMinutes(b.from))[0]
    if (next) {
      const opensDay = offset === 0 ? undefined : offset === 1 ? 'domani' : DAY_SHORT[d].toLowerCase()
      const minutesUntil = offset * 24 * 60 + toMinutes(next.from) - minutes
      return { kind: 'closed', opensAt: fmt(next.from), opensDay, minutesUntil }
    }
  }
  return { kind: 'closed' }
}

export function isClosingSoon(state: OpenState): boolean {
  return state.kind === 'open' && state.minutesLeft !== undefined && state.minutesLeft <= CLOSING_SOON_MIN
}

/** Whether the room is open until 21:00 or later today. */
export function opensLateToday(room: Room, date = new Date()): boolean {
  if (room.unavailable) return false
  const { day } = bolognaTime(date)
  return slotsOn(room, day).some((s) => s.to !== undefined && toMinutes(s.to) >= LATE_FROM)
}

export function openLabel(state: OpenState): string {
  switch (state.kind) {
    case 'open':
      if (!state.closesAt) return "Aperta · fino alla chiusura dell'edificio"
      return isClosingSoon(state)
        ? `Aperta · chiude tra ${state.minutesLeft} min`
        : `Aperta · chiude alle ${state.closesAt}`
    case 'closed':
      if (!state.opensAt) return 'Chiusa'
      return `Chiusa · apre ${state.opensDay ? `${state.opensDay} ` : ''}alle ${state.opensAt}`
    case 'unavailable':
      return 'Temporaneamente chiusa'
    case 'unknown':
      return 'Orario variabile'
  }
}

/** Weekly timetable grouped by consecutive days with the same hours. */
export function weeklyHours(room: Room): { days: string; hours: string; includes: Day[] }[] {
  const perDay = WEEK.map((d) => ({
    day: d,
    hours: slotsOn(room, d)
      .map((s) => (s.to ? `${fmt(s.from)}–${fmt(s.to)}` : `dalle ${fmt(s.from)}*`))
      .join(', '),
  }))

  const rows: { days: string; hours: string; includes: Day[] }[] = []
  let start = 0
  for (let i = 1; i <= perDay.length; i++) {
    if (i < perDay.length && perDay[i].hours === perDay[start].hours) continue
    const group = perDay.slice(start, i)
    const first = DAY_SHORT[group[0].day]
    const last = DAY_SHORT[group[group.length - 1].day]
    rows.push({
      days: group.length > 1 ? `${first}–${last}` : first,
      hours: group[0].hours || 'Chiusa',
      includes: group.map((g) => g.day),
    })
    start = i
  }
  return rows
}

