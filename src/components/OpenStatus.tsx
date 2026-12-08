import type { OpenState } from '../lib/hours'
import { openLabel } from '../lib/hours'

export function OpenStatus({ state }: { state: OpenState }) {
  return <span className={`open open--${state.kind}`}>{openLabel(state)}</span>
}
