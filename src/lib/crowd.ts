export type Crowd = 'empty' | 'half' | 'full'
export type CrowdStatus = Crowd | 'unknown'

export interface Report {
  crowd: Crowd
  at: number
}

/** A report older than this is no longer trusted. */
export const REPORT_TTL_MS = 3 * 60 * 60 * 1000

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
