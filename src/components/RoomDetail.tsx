import type { ReactNode } from 'react'
import { AFFLUENCES_URL, type Room } from '../data/rooms'
import { statusOf, type Report } from '../lib/crowd'
import { openState, weeklyHours } from '../lib/hours'
import { timeAgo } from '../lib/time'
import { OpenStatus } from './OpenStatus'
import { StatusBadge } from './StatusBadge'

interface Props {
  room: Room
  report: Report | undefined
  now: number
  onBack: () => void
  children?: ReactNode
}

export function RoomDetail({ room, report, now, onBack, children }: Props) {
  const [lat, lng] = room.position
  const directions = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`

  return (
    <section className="detail" aria-labelledby="detail-title">
      <button className="back" onClick={onBack}>
        ← Tutte le sale
      </button>

      <header className="detail__head">
        <h2 id="detail-title">{room.name}</h2>
        <p className="muted">{room.address}</p>
        <OpenStatus state={openState(room, new Date(now))} />
      </header>

      {room.notice && (
        <p className="notice" role="note">
          {room.notice}
        </p>
      )}

      <dl className="facts">
        <div>
          <dt>Affollamento</dt>
          <dd>
            <StatusBadge status={statusOf(report, now)} />
          </dd>
        </div>
        <div>
          <dt>Ultima segnalazione</dt>
          <dd>{report ? timeAgo(report.at, now) : '—'}</dd>
        </div>
      </dl>

      {children}

      <div>
        <h3 className="subhead">Orari</h3>
        {room.hoursNote ? (
          <p className="small">{room.hoursNote}</p>
        ) : (
          <table className="hours">
            <tbody>
              {weeklyHours(room).map((row) => (
                <tr key={row.days}>
                  <th scope="row">{row.days}</th>
                  <td>{row.hours}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div className="links">
        <a className="link" href={directions} target="_blank" rel="noreferrer">
          Indicazioni stradali ↗
        </a>
        {room.affluences && (
          <a className="link" href={AFFLUENCES_URL} target="_blank" rel="noreferrer">
            Posti in tempo reale su Affluences ↗
          </a>
        )}
      </div>
    </section>
  )
}
