export type LatLng = [lat: number, lng: number]

const EARTH_RADIUS_M = 6_371_000
/** Average walking speed, in metres per minute. */
const WALK_M_PER_MIN = 80

const rad = (deg: number) => (deg * Math.PI) / 180

/** Great-circle distance in metres (haversine). */
export function distanceM([lat1, lng1]: LatLng, [lat2, lng2]: LatLng): number {
  const dLat = rad(lat2 - lat1)
  const dLng = rad(lng2 - lng1)
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(dLng / 2) ** 2
  return 2 * EARTH_RADIUS_M * Math.asin(Math.sqrt(a))
}

export function formatDistance(metres: number): string {
  if (metres < 1000) return `${Math.max(10, Math.round(metres / 10) * 10)} m`
  return `${(metres / 1000).toFixed(1).replace('.', ',')} km`
}

export function walkMinutes(metres: number): number {
  return Math.max(1, Math.round(metres / WALK_M_PER_MIN))
}
