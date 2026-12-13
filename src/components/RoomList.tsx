import type { Room } from '../data/rooms'
import type { GeoStatus } from '../hooks/useGeolocation'
import { statusOf, type CrowdStatus, type Report } from '../lib/crowd'
import { distanceM, formatDistance, walkMinutes, type LatLng } from '../lib/geo'
import { openState, opensLateToday, type OpenState } from '../lib/hours'
import type { Filter, ListOptions, Sort } from '../lib/listOptions'
import { FavoriteButton } from './FavoriteButton'
import { OpenStatus } from './OpenStatus'
import { StatusBadge } from './StatusBadge'

const FILTERS: { id: Filter; label: string }[] = [
  { id: 'all', label: 'Tutte' },
  { id: 'open', label: 'Aperte ora' },
  { id: 'late', label: 'Fino a tardi' },
  { id: 'favorites', label: 'Preferite' },
]

const EMPTY_MESSAGE: Record<Filter, string> = {
  all: 'Nessuna sala corrisponde alla ricerca.',
  open: 'Nessuna sala aperta in questo momento.',
  late: 'Nessuna sala aperta oggi dopo le 21.',
  favorites: 'Non hai ancora sale preferite: tocca la stella nella scheda di una sala.',
}

/** Free rooms first, unknown last. */
const CROWD_RANK: Record<CrowdStatus, number> = { empty: 0, half: 1, full: 2, unknown: 3 }
/** Open rooms before closed ones. */
const OPEN_RANK: Record<OpenState['kind'], number> = { open: 0, unknown: 1, closed: 2, unavailable: 3 }

const normalize = (s: string) =>
  s
    .toLocaleLowerCase('it')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')

interface Props {
  rooms: Room[]
  reports: Record<string, Report>
  favorites: string[]
  now: number
  position: LatLng | null
  geoStatus: GeoStatus
  options: ListOptions
  onOptionsChange: (options: ListOptions) => void
  onLocate: () => void
  onSelect: (room: Room) => void
  onToggleFavorite: (roomId: string) => void
}

export function RoomList({
  rooms,
  reports,
  favorites,
  now,
  position,
  geoStatus,
  options,
  onOptionsChange,
  onLocate,
  onSelect,
  onToggleFavorite,
}: Props) {
  const date = new Date(now)
  const set = (patch: Partial<ListOptions>) => onOptionsChange({ ...options, ...patch })
  const q = normalize(options.query.trim())
  // distance sorting waits for a position; until then the recommended order applies
  const sort: Sort = options.sort === 'distance' && !position ? 'smart' : options.sort

  const rows = rooms
    .map((room) => ({
      room,
      open: openState(room, date),
      crowd: statusOf(reports[room.id], now),
      distance: position ? distanceM(position, room.position) : null,
    }))
    .filter(({ room, open }) => {
      if (q && !normalize(`${room.name} ${room.address}`).includes(q)) return false
      switch (options.filter) {
        case 'open':
          return open.kind === 'open'
        case 'late':
          return opensLateToday(room, date)
        case 'favorites':
          return favorites.includes(room.id)
        default:
          return true
      }
    })
    .sort((a, b) => {
      if (sort === 'distance' && a.distance !== null && b.distance !== null) {
        return a.distance - b.distance
      }
      if (sort === 'crowd' || sort === 'smart') {
        const diff = OPEN_RANK[a.open.kind] - OPEN_RANK[b.open.kind] || CROWD_RANK[a.crowd] - CROWD_RANK[b.crowd]
        if (diff) return diff
      }
      if (sort === 'smart' && a.open.kind === 'closed' && b.open.kind === 'closed') {
        const diff = (a.open.minutesUntil ?? Infinity) - (b.open.minutesUntil ?? Infinity)
        if (diff) return diff
      }
      return a.room.name.localeCompare(b.room.name, 'it')
    })

  const locateLabel =
    geoStatus === 'locating'
      ? 'Ti sto localizzando…'
      : geoStatus === 'denied'
        ? 'Posizione non autorizzata'
        : geoStatus === 'unavailable'
          ? 'Posizione non disponibile'
          : 'Vicino a me'

  return (
    <section aria-labelledby="list-title" className="list">
      <div className="list-head">
        <h2 id="list-title" className="section-title">
          Sale studio <span className="count">{rows.length}</span>
        </h2>
        {geoStatus !== 'ok' && (
          <button className="chip" onClick={onLocate} disabled={geoStatus === 'locating'}>
            <span aria-hidden="true">◎</span> {locateLabel}
          </button>
        )}
      </div>

      <div className="toolbar">
        <label className="search">
          <span className="visually-hidden">Cerca una sala</span>
          <input
            type="search"
            placeholder="Cerca per nome o via"
            value={options.query}
            onChange={(e) => set({ query: e.target.value })}
          />
        </label>

        <div className="filters" role="group" aria-label="Filtra le sale">
          {FILTERS.map((f) => (
            <button key={f.id} className="chip" aria-pressed={options.filter === f.id} onClick={() => set({ filter: f.id })}>
              {f.label}
            </button>
          ))}
        </div>

        <label className="sort">
          Ordina per
          <select value={sort} onChange={(e) => set({ sort: e.target.value as Sort })}>
            <option value="smart">Consigliato</option>
            <option value="name">Nome</option>
            <option value="crowd">Più libere prima</option>
            <option value="distance" disabled={!position}>
              Distanza{position ? '' : ' (attiva la posizione)'}
            </option>
          </select>
        </label>
      </div>

      <ul className="room-list" aria-live="polite" aria-relevant="additions removals">
        {rows.map(({ room, open, crowd, distance }) => (
          <li key={room.id} className="room-item">
            <button className="room-row" onClick={() => onSelect(room)}>
              <span className="room-row__text">
                <strong>{room.name}</strong>
                <span className="muted">
                  {room.address}
                  {distance !== null && (
                    <>
                      {' · '}
                      {formatDistance(distance)} · {walkMinutes(distance)} min a piedi
                    </>
                  )}
                </span>
                <OpenStatus state={open} />
              </span>
              <StatusBadge status={crowd} />
            </button>
            <FavoriteButton
              active={favorites.includes(room.id)}
              roomName={room.name}
              onToggle={() => onToggleFavorite(room.id)}
            />
          </li>
        ))}
        {rows.length === 0 && <li className="empty muted">{EMPTY_MESSAGE[q ? 'all' : options.filter]}</li>}
      </ul>
    </section>
  )
}
