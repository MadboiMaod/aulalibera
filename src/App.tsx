import { useState } from 'react'
import { CheckInPanel } from './components/CheckInPanel'
import { RoomMap } from './components/RoomMap'
import { RoomSheet } from './components/RoomSheet'
import { ROOMS, type Room } from './data/rooms'
import { useAppState } from './hooks/useAppState'
import { useNow } from './hooks/useNow'
import { statusOf } from './lib/crowd'
import { duration } from './lib/time'

export default function App() {
  const { state, report, checkIn, checkOut } = useAppState()
  const now = useNow()
  const [selected, setSelected] = useState<Room | null>(null)

  const activeRoom = ROOMS.find((r) => r.id === state.checkIn?.roomId)

  const pinClass = (room: Room) => {
    const status = statusOf(state.reports[room.id], now)
    return `pin--${status}${room.id === selected?.id ? ' pin--selected' : ''}`
  }

  return (
    <div className="app">
      <header className="topbar">
        <h1>
          Aula<span>Libera</span>
        </h1>
        {activeRoom && state.checkIn && (
          <button className="chip" onClick={() => setSelected(activeRoom)} title={activeRoom.name}>
            <span className="chip__dot" />
            In aula · {duration(state.checkIn.since, now)}
          </button>
        )}
      </header>

      <RoomMap rooms={ROOMS} selected={selected} pinClass={pinClass} onSelect={setSelected} />

      {selected && (
        <RoomSheet
          room={selected}
          report={state.reports[selected.id]}
          now={now}
          onClose={() => setSelected(null)}
        >
          <CheckInPanel
            roomId={selected.id}
            checkIn={state.checkIn}
            current={state.reports[selected.id]?.crowd ?? null}
            now={now}
            onCheckIn={(crowd) => checkIn(selected.id, crowd)}
            onReport={(crowd) => report(selected.id, crowd)}
            onCheckOut={checkOut}
          />
        </RoomSheet>
      )}
    </div>
  )
}
