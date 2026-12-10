import { CROWD_OPTIONS, type Report } from './crowd'

export interface CheckIn {
  roomId: string
  since: number
}

export interface AppState {
  reports: Record<string, Report>
  checkIn: CheckIn | null
  favorites: string[]
}

const KEY = 'aulalibera:v1'
const EMPTY: AppState = { reports: {}, checkIn: null, favorites: [] }

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null

const isReport = (v: unknown): v is Report =>
  isObject(v) && CROWD_OPTIONS.includes(v.crowd as Report['crowd']) && typeof v.at === 'number'

const isCheckIn = (v: unknown): v is CheckIn =>
  isObject(v) && typeof v.roomId === 'string' && typeof v.since === 'number'

/** Keeps only well-formed fields, so a corrupted or older entry never breaks the app. */
export function parseState(raw: unknown): AppState {
  if (!isObject(raw)) return EMPTY
  const reports = isObject(raw.reports)
    ? Object.fromEntries(Object.entries(raw.reports).filter((e): e is [string, Report] => isReport(e[1])))
    : {}
  const favorites = Array.isArray(raw.favorites) ? raw.favorites.filter((f) => typeof f === 'string') : []
  return { reports, checkIn: isCheckIn(raw.checkIn) ? raw.checkIn : null, favorites }
}

export function loadState(): AppState {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? parseState(JSON.parse(raw)) : EMPTY
  } catch {
    return EMPTY
  }
}

export function saveState(state: AppState) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state))
  } catch {
    // storage full or disabled: the app keeps working in memory
  }
}

export const STORAGE_KEY = KEY
