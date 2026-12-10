import { useCallback, useEffect, useState } from 'react'

const PREFIX = '#/sala/'

const readHash = () =>
  location.hash.startsWith(PREFIX) ? decodeURIComponent(location.hash.slice(PREFIX.length)) : null

/** Selected room id kept in the URL (#/sala/<id>), so rooms can be shared and the back button works. */
export function useRoomRoute() {
  const [roomId, setRoomId] = useState(readHash)

  useEffect(() => {
    const sync = () => setRoomId(readHash())
    window.addEventListener('popstate', sync)
    window.addEventListener('hashchange', sync)
    return () => {
      window.removeEventListener('popstate', sync)
      window.removeEventListener('hashchange', sync)
    }
  }, [])

  const select = useCallback((id: string | null) => {
    if (id === readHash()) return
    const url = id ? PREFIX + encodeURIComponent(id) : location.pathname + location.search
    history.pushState(null, '', url)
    setRoomId(id)
  }, [])

  return [roomId, select] as const
}

export function roomUrl(id: string): string {
  return `${location.origin}${location.pathname}${PREFIX}${encodeURIComponent(id)}`
}
