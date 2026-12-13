export type Crowd = 'empty' | 'half' | 'full'
export type CrowdStatus = Crowd | 'unknown'

export interface Report {
  crowd: Crowd
  /** Time of the newest report. */
  at: number
  /** How many people reported, when the value comes from the shared aggregate. */
  count?: number
}

/** A report older than this is no longer trusted. */
export const REPORT_TTL_HOURS = 3
export const REPORT_TTL_MS = REPORT_TTL_HOURS * 60 * 60 * 1000

export const CROWD_LABEL: Record<CrowdStatus, string> = {
  empty: 'Libera',
  half: 'Moderata',
  full: 'Affollata',
  unknown: 'Nessun dato',
}

export const CROWD_OPTIONS: Crowd[] = ['empty', 'half', 'full']

export function statusOf(report: Report | undefined, now = Date.now()): CrowdStatus {
  if (!report || now - report.at > REPORT_TTL_MS) return 'unknown'
  return report.crowd
}
