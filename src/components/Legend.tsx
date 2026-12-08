import { CROWD_LABEL, type CrowdStatus } from '../lib/crowd'

const ITEMS: CrowdStatus[] = ['empty', 'half', 'full', 'unknown']

export function Legend() {
  return (
    <footer className="legend">
      <ul>
        {ITEMS.map((s) => (
          <li key={s}>
            <span className={`dot dot--${s}`} />
            {CROWD_LABEL[s]}
          </li>
        ))}
      </ul>
      <p>
        L'affollamento è segnalato dagli utenti e resta valido per 3 ore. Orari e avvisi tratti dal
        sito dell'Università di Bologna (dicembre 2026): verifica sempre le fonti ufficiali.
        AulaLibera è un progetto indipendente, non affiliato all'Ateneo.
      </p>
    </footer>
  )
}
