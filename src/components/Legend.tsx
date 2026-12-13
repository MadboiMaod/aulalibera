import type { SyncStatus } from '../hooks/useSharedReports'
import { CROWD_LABEL, REPORT_TTL_HOURS, type CrowdStatus } from '../lib/crowd'
import { timeAgo } from '../lib/time'

const ITEMS: CrowdStatus[] = ['empty', 'half', 'full', 'unknown']

interface Props {
  sync: SyncStatus
  syncedAt: number | null
  now: number
}

function syncLabel({ sync, syncedAt, now }: Props) {
  if (sync === 'local') return 'Le segnalazioni restano su questo dispositivo'
  if (sync === 'live' && syncedAt) return `Segnalazioni condivise · aggiornate ${timeAgo(syncedAt, now)}`
  if (sync === 'offline') return 'Server non raggiungibile: vedi solo le tue segnalazioni'
  return 'Connessione in corso…'
}

export function Legend(props: Props) {
  return (
    <footer className="legend">
      <ul>
        {ITEMS.map((s) => (
          <li key={s}>
            <span className={`dot dot--${s}`} aria-hidden="true" />
            {CROWD_LABEL[s]}
          </li>
        ))}
      </ul>
      <p className={`sync sync--${props.sync}`} role="status">
        {syncLabel(props)}
      </p>
      <p>
        {props.sync === 'local'
          ? `L'affollamento è quello che segnali tu e vale ${REPORT_TTL_HOURS} ore. La condivisione tra studenti è in arrivo.`
          : `L'affollamento è segnalato dagli studenti, in forma anonima, e vale ${REPORT_TTL_HOURS} ore: le segnalazioni più recenti pesano di più.`}{' '}
        AulaLibera è un progetto indipendente, non affiliato all'Ateneo: verifica sempre le fonti ufficiali.
      </p>
    </footer>
  )
}
