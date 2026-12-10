import { isClosingSoon, openLabel, type OpenState } from '../lib/hours'

export function OpenStatus({ state }: { state: OpenState }) {
  const kind = isClosingSoon(state) ? 'closing' : state.kind
  return <span className={`open open--${kind}`}>{openLabel(state)}</span>
}
