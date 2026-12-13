import { CROWD_LABEL, CROWD_OPTIONS, type Crowd } from '../lib/crowd'
import type { CheckIn } from '../lib/storage'
import { duration } from '../lib/time'

interface Props {
  roomId: string
  /** Why check-in is not possible right now, if it isn't. */
  disabledReason?: string
  checkIn: CheckIn | null
  current: Crowd | null
  /** Why the last report could not be shared. */
  error?: string
  now: number
  onCheckIn: (crowd: Crowd) => void
  onReport: (crowd: Crowd) => void
  onCheckOut: () => void
}

export function CheckInPanel({
  roomId,
  disabledReason,
  checkIn,
  current,
  error,
  now,
  onCheckIn,
  onReport,
  onCheckOut,
}: Props) {
  const isHere = checkIn?.roomId === roomId
  const elsewhere = checkIn && !isHere

  if (disabledReason && !isHere) {
    return (
      <div className="checkin">
        <h3 className="checkin__title">Check-in non disponibile</h3>
        <p className="muted small">{disabledReason}</p>
      </div>
    )
  }

  return (
    <div className="checkin">
      <h3 className="checkin__title">{isHere ? 'Aggiorna la segnalazione' : 'Sei in questa aula?'}</h3>
      <p className="muted small">
        {isHere
          ? `Check-in effettuato ${duration(checkIn.since, now)} fa. Com'è la situazione adesso?`
          : "Indica quanto è affollata per effettuare il check-in."}
      </p>

      <div className="crowd-picker" role="group" aria-label="Affollamento">
        {CROWD_OPTIONS.map((crowd) => (
          <button
            key={crowd}
            className={`crowd-btn crowd-btn--${crowd}`}
            aria-pressed={isHere && current === crowd}
            onClick={() => (isHere ? onReport(crowd) : onCheckIn(crowd))}
          >
            {CROWD_LABEL[crowd]}
          </button>
        ))}
      </div>

      <p className="small checkin__error" role="status">
        {error}
      </p>

      {elsewhere && <p className="muted small">Il check-in verrà spostato in quest'aula.</p>}

      {isHere && (
        <button className="btn-secondary" onClick={onCheckOut}>
          Termina check-in
        </button>
      )}
    </div>
  )
}
