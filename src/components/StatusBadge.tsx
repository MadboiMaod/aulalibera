import { CROWD_LABEL, type CrowdStatus } from '../lib/crowd'

export function StatusBadge({ status }: { status: CrowdStatus }) {
  return <span className={`badge badge--${status}`}>{CROWD_LABEL[status]}</span>
}
