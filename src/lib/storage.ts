import type { Report } from './crowd'

export interface CheckIn {
  roomId: string
  since: number
}

export interface AppState {
  reports: Record<string, Report>
  checkIn: CheckIn | null
}

const KEY = 'aulalibera:v1'
const EMPTY: AppState = { reports: {}, checkIn: null }

export function loadState(): AppState {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? { ...EMPTY, ...JSON.parse(raw) } : EMPTY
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
