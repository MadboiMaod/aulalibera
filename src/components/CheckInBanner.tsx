import type { Room } from '../data/rooms'
import { duration } from '../lib/time'

interface Props {
  room: Room
  since: number
  now: number
  onOpen: () => void
}

export function CheckInBanner({ room, since, now, onOpen }: Props) {
  return (
    <button className="banner" onClick={onOpen}>
      <span className="banner__label">Check-in attivo</span>
      <span>
        {room.name} · da {duration(since, now)}
      </span>
    </button>
  )
}
