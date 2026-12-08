import { MapContainer, TileLayer, Marker } from 'react-leaflet'
import { divIcon } from 'leaflet'
import { BOLOGNA_CENTER, type Room } from '../data/rooms'
import { useDarkMode } from '../hooks/useDarkMode'

const TILES = {
  light: 'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png',
  dark: 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
}

const ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>'

function pinIcon(className: string) {
  return divIcon({
    className: `pin ${className}`,
    html: '<span></span>',
    iconSize: [28, 28],
    iconAnchor: [14, 14],
  })
}

interface Props {
  rooms: Room[]
  pinClass: (room: Room) => string
  onSelect: (room: Room) => void
}

export function RoomMap({ rooms, pinClass, onSelect }: Props) {
  const dark = useDarkMode()

  return (
    <MapContainer center={BOLOGNA_CENTER} zoom={15} zoomControl={false} className="map">
      <TileLayer key={dark ? 'dark' : 'light'} url={dark ? TILES.dark : TILES.light} attribution={ATTRIBUTION} />
      {rooms.map((room) => (
        <Marker
          key={room.id}
          position={room.position}
          icon={pinIcon(pinClass(room))}
          title={room.name}
          eventHandlers={{ click: () => onSelect(room) }}
        />
      ))}
    </MapContainer>
  )
}
