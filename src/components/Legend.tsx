import { CROWD_LABEL, REPORT_TTL_HOURS, type CrowdStatus } from '../lib/crowd'

const ITEMS: CrowdStatus[] = ['empty', 'half', 'full', 'unknown']

export function Legend() {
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
      <p>
        L'affollamento è segnalato dagli studenti e vale {REPORT_TTL_HOURS} ore. AulaLibera è un progetto indipendente,
        non affiliato all'Ateneo: verifica sempre le fonti ufficiali.
      </p>
    </footer>
  )
}
