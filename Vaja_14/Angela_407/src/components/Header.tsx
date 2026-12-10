type HeaderProps = {
  pageTitle: string
}

function Header({ pageTitle }: HeaderProps) {
  return (
    <header className="topbar">
      <div>
        <p className="eyebrow">YOUR SHOPPING COMPANION</p>
        <h1>{pageTitle}</h1>
      </div>
      <div className="profile" aria-hidden="true">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M5 8h14v11H5zM4 5h16v3H4zM9 12h6" />
        </svg>
      </div>
    </header>
  )
}

export default Header
