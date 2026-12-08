import type { Day, Room } from '../data/rooms'

const DAY_SHORT = ['Dom', 'Lun', 'Mar', 'Mer', 'Gio', 'Ven', 'Sab']
/** Week order for display: Monday first. */
const WEEK: Day[] = [1, 2, 3, 4, 5, 6, 0]

const toMinutes = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number)
  return h * 60 + m
}

const fmt = (hhmm: string) => hhmm.replace(/^0/, '')

function slotsOn(room: Room, day: Day) {
  return room.hours.filter((s) => s.days.includes(day))
}

export type OpenState =
  | { kind: 'open'; closesAt: string }
  | { kind: 'closed'; opensAt?: string; opensDay?: string }
  | { kind: 'unavailable' }
  | { kind: 'unknown' }

export function openState(room: Room, date = new Date()): OpenState {
  if (room.unavailable) return { kind: 'unavailable' }
  if (room.hours.length === 0) return { kind: 'unknown' }

  const day = date.getDay() as Day
  const minutes = date.getHours() * 60 + date.getMinutes()

  for (const slot of slotsOn(room, day)) {
    if (minutes >= toMinutes(slot.from) && minutes < toMinutes(slot.to)) {
      return { kind: 'open', closesAt: fmt(slot.to) }
    }
  }

  // next opening: later today, then the following days
  for (let offset = 0; offset < 7; offset++) {
    const d = ((day + offset) % 7) as Day
    const next = slotsOn(room, d)
      .filter((s) => offset > 0 || toMinutes(s.from) > minutes)
      .sort((a, b) => toMinutes(a.from) - toMinutes(b.from))[0]
    if (next) {
      const opensDay = offset === 0 ? undefined : offset === 1 ? 'domani' : DAY_SHORT[d].toLowerCase()
      return { kind: 'closed', opensAt: fmt(next.from), opensDay }
    }
  }
  return { kind: 'closed' }
}

export function openLabel(state: OpenState): string {
  switch (state.kind) {
    case 'open':
      return `Aperta · chiude alle ${state.closesAt}`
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
export function weeklyHours(room: Room): { days: string; hours: string }[] {
  const perDay = WEEK.map((d) => ({
    day: d,
    hours: slotsOn(room, d)
      .map((s) => `${fmt(s.from)}–${fmt(s.to)}`)
      .join(', '),
  }))

  const rows: { days: string; hours: string }[] = []
  let start = 0
  for (let i = 1; i <= perDay.length; i++) {
    if (i < perDay.length && perDay[i].hours === perDay[start].hours) continue
    const group = perDay.slice(start, i)
    const first = DAY_SHORT[group[0].day]
    const last = DAY_SHORT[group[group.length - 1].day]
    rows.push({ days: group.length > 1 ? `${first}–${last}` : first, hours: group[0].hours || 'Chiusa' })
    start = i
  }
  return rows
}
