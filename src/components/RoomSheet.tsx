import type { ReactNode } from 'react'
import type { Room } from '../data/rooms'
import { statusOf, type Report } from '../lib/crowd'
import { timeAgo } from '../lib/time'
import { StatusBadge } from './StatusBadge'

interface Props {
  room: Room
  report: Report | undefined
  now: number
  onClose: () => void
  children?: ReactNode
}

export function RoomSheet({ room, report, now, onClose, children }: Props) {
  const [lat, lng] = room.position
  const directions = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`

  return (
    <section className="sheet" aria-labelledby="sheet-title">
      <div className="sheet__head">
        <div>
          <h2 id="sheet-title">{room.name}</h2>
          {room.address && <p className="muted">{room.address}</p>}
        </div>
        <button className="icon-btn" onClick={onClose} aria-label="Chiudi">
          ✕
        </button>
      </div>

      <div className="sheet__status">
        <StatusBadge status={statusOf(report, now)} />
        <span className="muted">
          {report ? `Aggiornato ${timeAgo(report.at, now)}` : 'Nessun aggiornamento'}
        </span>
      </div>

      {children}

      <a className="link" href={directions} target="_blank" rel="noreferrer">
        Indicazioni →
      </a>
    </section>
  )
}
