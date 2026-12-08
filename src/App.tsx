import { useState } from 'react'
import { RoomMap } from './components/RoomMap'
import { RoomSheet } from './components/RoomSheet'
import { ROOMS, type Room } from './data/rooms'
import { useAppState } from './hooks/useAppState'
import { useNow } from './hooks/useNow'
import { statusOf } from './lib/crowd'

export default function App() {
  const { state } = useAppState()
  const now = useNow()
  const [selected, setSelected] = useState<Room | null>(null)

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
      </header>

      <RoomMap rooms={ROOMS} pinClass={pinClass} onSelect={setSelected} />

      {selected && (
        <RoomSheet
          room={selected}
          report={state.reports[selected.id]}
          now={now}
          onClose={() => setSelected(null)}
        />
      )}
    </div>
  )
}
