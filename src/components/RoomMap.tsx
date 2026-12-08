import { useEffect } from 'react'
import { MapContainer, TileLayer, Marker, useMap } from 'react-leaflet'
import { divIcon, latLngBounds } from 'leaflet'
import type { Room } from '../data/rooms'

const TILES = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png'
const ATTRIBUTION = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'

function pinIcon(className: string) {
  return divIcon({
    className: `pin ${className}`,
    html: '<span></span>',
    iconSize: [28, 28],
    iconAnchor: [14, 14],
  })
}

/** Centers the selected room in the part of the map not covered by the sheet. */
function FocusRoom({ room }: { room: Room | null }) {
  const map = useMap()
  useEffect(() => {
    if (!room) return
    const zoom = Math.max(map.getZoom(), 16)
    const point = map.project(room.position, zoom).add([0, map.getSize().y * 0.25])
    map.flyTo(map.unproject(point, zoom), zoom, { duration: 0.5 })
  }, [map, room])
  return null
}

interface Props {
  rooms: Room[]
  selected: Room | null
  pinClass: (room: Room) => string
  onSelect: (room: Room) => void
}

export function RoomMap({ rooms, selected, pinClass, onSelect }: Props) {
  const bounds = latLngBounds(rooms.map((r) => r.position))

  return (
    <MapContainer
      bounds={bounds}
      boundsOptions={{ padding: [40, 40], paddingTopLeft: [40, 100] }}
      zoomControl={false}
      className="map"
    >
      <TileLayer url={TILES} attribution={ATTRIBUTION} maxZoom={19} />
      {rooms.map((room) => (
        <Marker
          key={room.id}
          position={room.position}
          icon={pinIcon(pinClass(room))}
          title={room.name}
          eventHandlers={{ click: () => onSelect(room) }}
        />
      ))}
      <FocusRoom room={selected} />
    </MapContainer>
  )
}
