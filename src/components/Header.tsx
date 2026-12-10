export function Header({ onInfo }: { onInfo: () => void }) {
  return (
    <header className="header">
      <svg className="header__mark" viewBox="0 0 32 32" aria-hidden="true">
        <rect width="32" height="32" rx="6" />
        <path d="M9 23V12l7-4 7 4v11M13 23v-6h6v6" />
      </svg>
      <div className="header__text">
        <h1>AulaLibera</h1>
        <p>Affollamento delle aule studio · Bologna</p>
      </div>
      <button className="header__info" onClick={onInfo} aria-haspopup="dialog">
        Info
      </button>
    </header>
  )
}
