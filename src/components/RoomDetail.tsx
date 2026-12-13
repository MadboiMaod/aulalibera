import { useEffect, useRef, useState, type ReactNode } from 'react'
import { AFFLUENCES_URL, type Room } from '../data/rooms'
import { roomUrl } from '../hooks/useRoomRoute'
import { statusOf, type Report } from '../lib/crowd'
import { distanceM, formatDistance, walkMinutes, type LatLng } from '../lib/geo'
import { bolognaTime, openState, weeklyHours } from '../lib/hours'
import { timeAgo } from '../lib/time'
import { FavoriteButton } from './FavoriteButton'
import { OpenStatus } from './OpenStatus'
import { StatusBadge } from './StatusBadge'

interface Props {
  room: Room
  report: Report | undefined
  now: number
  position: LatLng | null
  favorite: boolean
  onToggleFavorite: () => void
  onBack: () => void
  children?: ReactNode
}

export function RoomDetail({ room, report, now, position, favorite, onToggleFavorite, onBack, children }: Props) {
  const [lat, lng] = room.position
  const directions = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}&travelmode=walking`
  const distance = position ? distanceM(position, room.position) : null
  const date = new Date(now)
  const today = bolognaTime(date).day
  const titleRef = useRef<HTMLHeadingElement>(null)
  const [shared, setShared] = useState(false)

  // move focus to the room name so keyboard and screen-reader users land on the new content
  useEffect(() => {
    titleRef.current?.focus({ preventScroll: true })
  }, [])

  useEffect(() => {
    if (!shared) return
    const id = setTimeout(() => setShared(false), 2500)
    return () => clearTimeout(id)
  }, [shared])

  const share = async () => {
    const url = roomUrl(room.id)
    try {
      if (navigator.share) {
        await navigator.share({ title: `${room.name} · AulaLibera`, url })
      } else {
        await navigator.clipboard.writeText(url)
        setShared(true)
      }
    } catch {
      // share sheet dismissed or clipboard blocked: nothing to do
    }
  }

  return (
    <section className="detail" aria-labelledby="detail-title">
      <button className="back" onClick={onBack}>
        ← Tutte le sale
      </button>

      <header className="detail__head">
        <div className="detail__title">
          <h2 id="detail-title" ref={titleRef} tabIndex={-1}>
            {room.name}
          </h2>
          <FavoriteButton active={favorite} roomName={room.name} onToggle={onToggleFavorite} />
        </div>
        <p className="muted">
          {room.address}
          {distance !== null && ` · ${formatDistance(distance)} · ${walkMinutes(distance)} min a piedi`}
        </p>
        <OpenStatus state={openState(room, date)} />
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
          <dd>
            {report ? timeAgo(report.at, now) : '—'}
            {report?.count !== undefined && (
              <span className="facts__note">
                {report.count === 1 ? '1 segnalazione' : `${report.count} segnalazioni`}
              </span>
            )}
          </dd>
        </div>
      </dl>

      {children}

      <div>
        <h3 className="subhead">Orari</h3>
        <table className="hours">
          <tbody>
            {weeklyHours(room).map((row) => {
              const isToday = row.includes.includes(today)
              return (
                <tr key={row.days} className={isToday ? 'hours__today' : undefined}>
                  <th scope="row">
                    {row.days}
                    {isToday && <span className="visually-hidden"> (oggi)</span>}
                  </th>
                  <td>{row.hours}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
        {room.hours.some((h) => !h.to) && (
          <p className="muted small hours__note">* fino alla chiusura dell'edificio</p>
        )}
      </div>

      <div className="links">
        <a className="link" href={directions} target="_blank" rel="noreferrer">
          Indicazioni a piedi ↗
        </a>
        {room.affluences && (
          <a className="link" href={AFFLUENCES_URL} target="_blank" rel="noreferrer">
            Posti in tempo reale su Affluences ↗
          </a>
        )}
        <button className="link link--button" onClick={share}>
          {shared ? 'Link copiato' : 'Condividi questa sala'}
        </button>
      </div>
    </section>
  )
}
