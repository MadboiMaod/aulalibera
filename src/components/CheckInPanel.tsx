import { CROWD_LABEL, CROWD_OPTIONS, type Crowd } from '../lib/crowd'
import type { CheckIn } from '../lib/storage'
import { duration } from '../lib/time'

interface Props {
  roomId: string
  checkIn: CheckIn | null
  current: Crowd | null
  now: number
  onCheckIn: (crowd: Crowd) => void
  onReport: (crowd: Crowd) => void
  onCheckOut: () => void
}

export function CheckInPanel({ roomId, checkIn, current, now, onCheckIn, onReport, onCheckOut }: Props) {
  const isHere = checkIn?.roomId === roomId
  const elsewhere = checkIn && !isHere

  return (
    <div className="checkin">
      <p className="checkin__title">
        {isHere ? `Sei qui da ${duration(checkIn.since, now)} · com'è adesso?` : "Sei qui? Dicci com'è"}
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

      {elsewhere && <p className="muted small">Il check-in verrà spostato in quest'aula.</p>}

      {isHere && (
        <button className="btn-ghost" onClick={onCheckOut}>
          Esci dall'aula
        </button>
      )}
    </div>
  )
}
