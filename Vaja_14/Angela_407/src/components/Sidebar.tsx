import type { ReactNode } from 'react'
import type { PageName } from '../types'

type SidebarProps = {
  activePage: PageName
  onPageChange: (page: PageName) => void
}

type NavigationIconName = 'dashboard' | 'coupons' | 'favourites' | 'archive'

const navigationIcons: Record<NavigationIconName, ReactNode> = {
  dashboard: (
    <>
      <rect x="4" y="4" width="6" height="6" rx="1" />
      <rect x="14" y="4" width="6" height="6" rx="1" />
      <rect x="4" y="14" width="6" height="6" rx="1" />
      <rect x="14" y="14" width="6" height="6" rx="1" />
    </>
  ),
  coupons: (
    <>
      <path d="M4 5h16v4a2 2 0 0 0 0 4v4H4v-4a2 2 0 0 0 0-4V5Z" />
      <path d="M9 8v1m0 3v1m0 3v1" />
    </>
  ),
  favourites: (
    <path d="M20.8 8.8c0 5.2-8.8 10-8.8 10s-8.8-4.8-8.8-10A4.7 4.7 0 0 1 12 6.5a4.7 4.7 0 0 1 8.8 2.3Z" />
  ),
  archive: (
    <>
      <path d="M4 7h16v13H4z" />
      <path d="M3 4h18v3H3zM9 11h6" />
    </>
  ),
}

function NavigationIcon({ name }: { name: NavigationIconName }) {
  return (
    <svg
      className="nav-icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {navigationIcons[name]}
    </svg>
  )
}

const navigationItems: { page: PageName; icon: NavigationIconName }[] = [
  { page: 'Dashboard', icon: 'dashboard' },
  { page: 'My Coupons', icon: 'coupons' },
  { page: 'Favourite Stores', icon: 'favourites' },
  { page: 'Archive', icon: 'archive' },
]

function Sidebar({ activePage, onPageChange }: SidebarProps) {
  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-icon" aria-hidden="true">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M4 7.5A2.5 2.5 0 0 1 6.5 5H19v14H6.5A2.5 2.5 0 0 1 4 16.5v-9Z" />
            <path d="M4 8h15M15.5 12h3.5" />
            <circle cx="15.5" cy="12" r=".6" fill="currentColor" />
          </svg>
        </div>
        <span>ShopWallet</span>
      </div>

      <p className="nav-label">MENU</p>

      {navigationItems.map(({ page, icon }) => (
        <button
          type="button"
          key={page}
          className={`nav-item ${activePage === page ? 'selected' : ''}`}
          aria-current={activePage === page ? 'page' : undefined}
          onClick={() => onPageChange(page)}
        >
          <NavigationIcon name={icon} />
          <span>{page}</span>
        </button>
      ))}

      <div className="sidebar-bottom">
        <p>YOUR PERSONAL COUPON WALLET</p>
        <span>Keep your discounts in one place.</span>
      </div>
    </aside>
  )
}

export default Sidebar
