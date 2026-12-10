interface Props {
  active: boolean
  roomName: string
  onToggle: () => void
}

export function FavoriteButton({ active, roomName, onToggle }: Props) {
  return (
    <button
      className="fav"
      aria-pressed={active}
      aria-label={active ? `Rimuovi ${roomName} dai preferiti` : `Aggiungi ${roomName} ai preferiti`}
      title={active ? 'Rimuovi dai preferiti' : 'Aggiungi ai preferiti'}
      onClick={onToggle}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z" />
      </svg>
    </button>
  )
}
