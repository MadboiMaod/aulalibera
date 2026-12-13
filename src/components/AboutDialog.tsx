import { useEffect, useRef } from 'react'
import { AFFLUENCES_URL, DATA_UPDATED, ROOMS, SOURCE_URL, SPEIS_URL } from '../data/rooms'
import { SHARED_REPORTS } from '../lib/api'
import { REPORT_TTL_HOURS } from '../lib/crowd'

interface Props {
  open: boolean
  onClose: () => void
}

export function AboutDialog({ open, onClose }: Props) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  return (
    <dialog
      ref={ref}
      className="about"
      aria-labelledby="about-title"
      onClose={onClose}
      onClick={(e) => {
        // a click on the backdrop lands on the dialog element itself
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="about__body">
        <div className="about__head">
          <h2 id="about-title">Come funziona</h2>
          <button className="about__close" onClick={onClose} aria-label="Chiudi">
            ×
          </button>
        </div>

        <p>
          AulaLibera mette su un'unica mappa le {ROOMS.length} sale studio del Campus di Bologna, con orari, avvisi e
          quanto sono piene adesso.
        </p>

        <h3>Affollamento</h3>
        {SHARED_REPORTS ? (
          <p>
            Quando sei in una sala, fai check-in e indica se è libera, moderata o affollata. La tua segnalazione si
            somma a quelle degli altri studenti: di ogni dispositivo conta solo l'ultima, quelle recenti pesano di più
            e dopo {REPORT_TTL_HOURS} ore scadono. Il check-in si chiude da solo quando la sala chiude.
          </p>
        ) : (
          <p>
            Quando sei in una sala, fai check-in e indica se è libera, moderata o affollata. Per ora la segnalazione
            resta su questo dispositivo e scade dopo {REPORT_TTL_HOURS} ore; la condivisione tra studenti è in
            arrivo. Il check-in si chiude da solo quando la sala chiude.
          </p>
        )}

        <h3>Privacy</h3>
        <p>
          {SHARED_REPORTS
            ? "Niente account e niente tracciamento. Al server arrivano solo sala, affollamento e un codice casuale del dispositivo, salvato solo come impronta irreversibile (hash) per contare un voto a testa. Check-in e preferiti restano su questo dispositivo."
            : 'Niente account, niente server e niente tracciamento: check-in, segnalazioni e preferiti restano su questo dispositivo.'}{' '}
          La posizione si usa solo se la chiedi tu, per ordinare le sale per distanza, e non viene salvata né inviata.
        </p>

        <h3>Fonti</h3>
        <p>
          Orari e avvisi vengono dalla{' '}
          <a href={SOURCE_URL} target="_blank" rel="noreferrer">
            pagina ufficiale delle sale studio
          </a>{' '}
          (aggiornati al {DATA_UPDATED}). Prima di uscire controlla sempre le fonti ufficiali. Per i posti in tempo reale
          in alcune sale c'è{' '}
          <a href={AFFLUENCES_URL} target="_blank" rel="noreferrer">
            Affluences
          </a>
          , per prenotare uno spazio{' '}
          <a href={SPEIS_URL} target="_blank" rel="noreferrer">
            SPEIS
          </a>
          .
        </p>

        <p className="muted small">
          AulaLibera è un progetto indipendente e open source, non affiliato all'Università di Bologna né a ER.GO.
        </p>
      </div>
    </dialog>
  )
}
