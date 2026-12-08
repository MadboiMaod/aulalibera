import { useEffect, useRef, useState } from 'react'
import { CheckInBanner } from './components/CheckInBanner'
import { CheckInPanel } from './components/CheckInPanel'
import { Header } from './components/Header'
import { Legend } from './components/Legend'
import { RoomDetail } from './components/RoomDetail'
import { RoomList } from './components/RoomList'
import { RoomMap } from './components/RoomMap'
import { ROOMS, type Room } from './data/rooms'
import { useAppState } from './hooks/useAppState'
import { useNow } from './hooks/useNow'
import { statusOf } from './lib/crowd'
import { openState } from './lib/hours'

function checkInBlock(room: Room, date: Date): string | undefined {
  const kind = openState(room, date).kind
  if (kind === 'unavailable') return 'La sala è temporaneamente chiusa.'
  if (kind === 'closed') return "Il check-in è disponibile durante l'orario di apertura."
}

export default function App() {
  const { state, report, checkIn, checkOut } = useAppState()
  const now = useNow()
  const [selected, setSelected] = useState<Room | null>(null)
  const panelRef = useRef<HTMLElement>(null)

  useEffect(() => {
    panelRef.current?.scrollTo({ top: 0 })
  }, [selected])

  const activeRoom = ROOMS.find((r) => r.id === state.checkIn?.roomId)

  const pinClass = (room: Room) => {
    const classes = [`pin--${statusOf(state.reports[room.id], now)}`]
    if (openState(room, new Date(now)).kind !== 'open') classes.push('pin--closed')
    if (room.id === selected?.id) classes.push('pin--selected')
    return classes.join(' ')
  }

  return (
    <div className="app">
      <Header />

      <main className="layout">
        <div className="map-wrap">
          <RoomMap rooms={ROOMS} selected={selected} pinClass={pinClass} onSelect={setSelected} />
        </div>

        <aside className="panel" ref={panelRef}>
          {activeRoom && state.checkIn && activeRoom.id !== selected?.id && (
            <CheckInBanner
              room={activeRoom}
              since={state.checkIn.since}
              now={now}
              onOpen={() => setSelected(activeRoom)}
            />
          )}

          {selected ? (
            <RoomDetail
              key={selected.id}
              room={selected}
              report={state.reports[selected.id]}
              now={now}
              onBack={() => setSelected(null)}
            >
              <CheckInPanel
                roomId={selected.id}
                disabledReason={checkInBlock(selected, new Date(now))}
                checkIn={state.checkIn}
                current={state.reports[selected.id]?.crowd ?? null}
                now={now}
                onCheckIn={(crowd) => checkIn(selected.id, crowd)}
                onReport={(crowd) => report(selected.id, crowd)}
                onCheckOut={checkOut}
              />
            </RoomDetail>
          ) : (
            <RoomList rooms={ROOMS} reports={state.reports} now={now} onSelect={setSelected} />
          )}

          <Legend />
        </aside>
      </main>
    </div>
  )
}
