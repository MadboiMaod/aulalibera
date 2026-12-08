import { useEffect, useMemo } from 'react'
import { MapContainer, TileLayer, Marker, useMap } from 'react-leaflet'
import { divIcon, latLngBounds, type LatLngBounds } from 'leaflet'
import type { Room } from '../data/rooms'

const TILES = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png'
const ATTRIBUTION = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'

function pinIcon(className: string) {
  return divIcon({
    className: `pin ${className}`,
    html: '<span></span>',
    iconSize: [22, 22],
    iconAnchor: [11, 11],
  })
}

/** Centers the selected room, or shows every room when nothing is selected. */
function FocusRoom({ room, bounds }: { room: Room | null; bounds: LatLngBounds }) {
  const map = useMap()
  useEffect(() => {
    if (room) map.flyTo(room.position, Math.max(map.getZoom(), 16), { duration: 0.5 })
    else map.flyToBounds(bounds, { padding: [32, 32], duration: 0.5 })
  }, [map, room, bounds])
  return null
}

interface Props {
  rooms: Room[]
  selected: Room | null
  pinClass: (room: Room) => string
  onSelect: (room: Room) => void
}

export function RoomMap({ rooms, selected, pinClass, onSelect }: Props) {
  const bounds = useMemo(() => latLngBounds(rooms.map((r) => r.position)), [rooms])

  return (
    <MapContainer
      bounds={bounds}
      boundsOptions={{ padding: [32, 32] }}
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
      <FocusRoom room={selected} bounds={bounds} />
    </MapContainer>
  )
}
