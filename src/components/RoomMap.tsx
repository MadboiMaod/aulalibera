import { useEffect, useMemo } from 'react'
import { CircleMarker, MapContainer, Marker, TileLayer, useMap } from 'react-leaflet'
import { divIcon, latLngBounds, type LatLngBounds } from 'leaflet'
import type { Room } from '../data/rooms'
import type { LatLng } from '../lib/geo'

const TILES = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png'
const ATTRIBUTION = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'

function pinIcon(className: string) {
  return divIcon({
    className: `pin ${className}`,
    html: '<span></span>',
    // the dot stays small, but the tap target meets the 24px minimum
    iconSize: [28, 28],
    iconAnchor: [14, 14],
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
  userPosition: LatLng | null
  pinClass: (room: Room) => string
  pinLabel: (room: Room) => string
  onSelect: (room: Room) => void
}

export function RoomMap({ rooms, selected, userPosition, pinClass, pinLabel, onSelect }: Props) {
  const bounds = useMemo(() => latLngBounds(rooms.map((r) => r.position)), [rooms])

  return (
    <MapContainer bounds={bounds} boundsOptions={{ padding: [32, 32] }} className="map">
      <TileLayer url={TILES} attribution={ATTRIBUTION} maxZoom={19} />
      {rooms.map((room) => (
        <Marker
          key={room.id}
          position={room.position}
          icon={pinIcon(pinClass(room))}
          title={pinLabel(room)}
          alt={pinLabel(room)}
          keyboard
          eventHandlers={{ click: () => onSelect(room) }}
        />
      ))}
      {userPosition && (
        <CircleMarker
          center={userPosition}
          radius={7}
          interactive={false}
          pathOptions={{ className: 'user-dot', weight: 3, fillOpacity: 1 }}
        />
      )}
      <FocusRoom room={selected} bounds={bounds} />
    </MapContainer>
  )
}
