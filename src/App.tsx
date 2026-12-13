import { useEffect, useRef, useState } from 'react'
import { AboutDialog } from './components/AboutDialog'
import { CheckInBanner } from './components/CheckInBanner'
import { CheckInPanel } from './components/CheckInPanel'
import { Header } from './components/Header'
import { Legend } from './components/Legend'
import { RoomDetail } from './components/RoomDetail'
import { RoomList } from './components/RoomList'
import { RoomMap } from './components/RoomMap'
import { ROOMS, type Room } from './data/rooms'
import { useAppState } from './hooks/useAppState'
import { useGeolocation } from './hooks/useGeolocation'
import { useNow } from './hooks/useNow'
import { useRoomRoute } from './hooks/useRoomRoute'
import { displayedReport, useSharedReports } from './hooks/useSharedReports'
import { CROWD_LABEL, statusOf, type Crowd, type Report } from './lib/crowd'
import { openLabel, openState } from './lib/hours'
import { DEFAULT_LIST_OPTIONS, type ListOptions } from './lib/listOptions'

/** Fallback for rooms without fixed hours: no one studies 12 hours straight. */
const MAX_CHECK_IN_MS = 12 * 60 * 60 * 1000

function checkInBlock(room: Room, date: Date): string | undefined {
  const kind = openState(room, date).kind
  if (kind === 'unavailable') return 'La sala è temporaneamente chiusa.'
  if (kind === 'closed') return "Il check-in è disponibile durante l'orario di apertura."
}

export default function App() {
  const { state, report, restoreReport, checkIn, checkOut, toggleFavorite } = useAppState()
  const shared = useSharedReports()
  const now = useNow()
  const geo = useGeolocation()
  const [selectedId, select] = useRoomRoute()
  const [listOptions, setListOptions] = useState<ListOptions>(DEFAULT_LIST_OPTIONS)
  const [aboutOpen, setAboutOpen] = useState(false)
  const panelRef = useRef<HTMLElement>(null)

  const selected = ROOMS.find((r) => r.id === selectedId) ?? null
  const activeRoom = ROOMS.find((r) => r.id === state.checkIn?.roomId)

  const { clearError } = shared
  useEffect(() => {
    panelRef.current?.scrollTo({ top: 0 })
    clearError()
  }, [selectedId, clearError])

  // a check-in ends by itself when its room closes, so stale check-ins never linger
  useEffect(() => {
    if (!activeRoom) {
      if (state.checkIn) checkOut()
      return
    }
    const kind = openState(activeRoom, new Date(now)).kind
    const tooOld = state.checkIn && now - state.checkIn.since > MAX_CHECK_IN_MS
    if (kind === 'closed' || kind === 'unavailable' || tooOld) checkOut()
  }, [activeRoom, state.checkIn, now, checkOut])

  const reports: Record<string, Report> = {}
  for (const room of ROOMS) {
    const r = displayedReport(shared.reports[room.id], state.reports[room.id])
    if (r) reports[room.id] = r
  }

  /**
   * Saves the report on the device, then shares it. If the server refuses it (as opposed to
   * being unreachable) the own report is rolled back, so the screen agrees with everyone else's.
   */
  const share = async (roomId: string, crowd: Crowd, saveLocally: () => void) => {
    const previous = state.reports[roomId]
    saveLocally()
    const result = await shared.submit(roomId, crowd)
    if (!result.ok && result.error !== 'network') restoreReport(roomId, previous)
  }

  const handleCheckIn = (roomId: string, crowd: Crowd) => share(roomId, crowd, () => checkIn(roomId, crowd))
  const handleReport = (roomId: string, crowd: Crowd) => share(roomId, crowd, () => report(roomId, crowd))

  const pinClass = (room: Room) => {
    const classes = [`pin--${statusOf(reports[room.id], now)}`]
    if (openState(room, new Date(now)).kind !== 'open') classes.push('pin--closed')
    if (room.id === selected?.id) classes.push('pin--selected')
    return classes.join(' ')
  }

  const pinLabel = (room: Room) =>
    `${room.name}: ${openLabel(openState(room, new Date(now)))}, ${CROWD_LABEL[statusOf(reports[room.id], now)].toLowerCase()}`

  const selectRoom = (room: Room) => select(room.id)

  return (
    <div className="app">
      <a className="skip-link" href="#panel">
        Vai all'elenco delle sale
      </a>
      <Header onInfo={() => setAboutOpen(true)} />

      <main className="layout">
        <div className="map-wrap">
          <RoomMap
            rooms={ROOMS}
            selected={selected}
            userPosition={geo.position}
            pinClass={pinClass}
            pinLabel={pinLabel}
            onSelect={selectRoom}
          />
        </div>

        <aside className="panel" id="panel" ref={panelRef} aria-label="Sale studio">
          {activeRoom && state.checkIn && activeRoom.id !== selected?.id && (
            <CheckInBanner
              room={activeRoom}
              since={state.checkIn.since}
              now={now}
              onOpen={() => select(activeRoom.id)}
            />
          )}

          {selected ? (
            <RoomDetail
              key={selected.id}
              room={selected}
              report={reports[selected.id]}
              now={now}
              position={geo.position}
              favorite={state.favorites.includes(selected.id)}
              onToggleFavorite={() => toggleFavorite(selected.id)}
              onBack={() => select(null)}
            >
              <CheckInPanel
                roomId={selected.id}
                disabledReason={checkInBlock(selected, new Date(now))}
                checkIn={state.checkIn}
                current={state.reports[selected.id]?.crowd ?? null}
                now={now}
                error={shared.sendError?.roomId === selected.id ? shared.sendError.message : undefined}
                onCheckIn={(crowd) => handleCheckIn(selected.id, crowd)}
                onReport={(crowd) => handleReport(selected.id, crowd)}
                onCheckOut={checkOut}
              />
            </RoomDetail>
          ) : (
            <RoomList
              rooms={ROOMS}
              reports={reports}
              favorites={state.favorites}
              now={now}
              position={geo.position}
              geoStatus={geo.status}
              options={listOptions}
              onOptionsChange={setListOptions}
              onLocate={() => {
                geo.locate()
                // nearest rooms first as soon as the position arrives
                setListOptions((o) => ({ ...o, sort: 'distance' }))
              }}
              onSelect={selectRoom}
              onToggleFavorite={toggleFavorite}
            />
          )}

          <Legend sync={shared.status} syncedAt={shared.syncedAt} now={now} />
        </aside>
      </main>

      <AboutDialog open={aboutOpen} onClose={() => setAboutOpen(false)} />
    </div>
  )
}
