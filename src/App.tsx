import { RoomMap } from './components/RoomMap'
import { ROOMS } from './data/rooms'

export default function App() {
  return (
    <div className="app">
      <header className="topbar">
        <h1>
          Aula<span>Libera</span>
        </h1>
      </header>
      <RoomMap rooms={ROOMS} pinClass={() => 'pin--unknown'} onSelect={() => {}} />
    </div>
  )
}
