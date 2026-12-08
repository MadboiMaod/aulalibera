import { useState } from 'react'
import type { Room } from '../data/rooms'
import { statusOf, type Report } from '../lib/crowd'
import { openState } from '../lib/hours'
import { OpenStatus } from './OpenStatus'
import { StatusBadge } from './StatusBadge'

interface Props {
  rooms: Room[]
  reports: Record<string, Report>
  now: number
  onSelect: (room: Room) => void
}

export function RoomList({ rooms, reports, now, onSelect }: Props) {
  const [onlyOpen, setOnlyOpen] = useState(false)
  const date = new Date(now)

  const rows = rooms
    .map((room) => ({ room, open: openState(room, date) }))
    .filter(({ open }) => !onlyOpen || open.kind === 'open')
    .sort((a, b) => a.room.name.localeCompare(b.room.name, 'it'))

  return (
    <section aria-labelledby="list-title">
      <div className="list-head">
        <h2 id="list-title" className="section-title">
          Sale studio <span className="count">{rows.length}</span>
        </h2>
        <div className="segmented" role="group" aria-label="Filtro">
          <button aria-pressed={!onlyOpen} onClick={() => setOnlyOpen(false)}>
            Tutte
          </button>
          <button aria-pressed={onlyOpen} onClick={() => setOnlyOpen(true)}>
            Aperte ora
          </button>
        </div>
      </div>

      <ul className="room-list">
        {rows.map(({ room, open }) => (
          <li key={room.id}>
            <button className="room-row" onClick={() => onSelect(room)}>
              <span className="room-row__text">
                <strong>{room.name}</strong>
                <span className="muted">{room.address}</span>
                <OpenStatus state={open} />
              </span>
              <StatusBadge status={statusOf(reports[room.id], now)} />
            </button>
          </li>
        ))}
        {rows.length === 0 && <li className="empty muted">Nessuna sala aperta in questo momento.</li>}
      </ul>
    </section>
  )
}
