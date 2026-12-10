import { couponSortOptions } from '../types'
import type { Coupon, CouponSortOption, PageName } from '../types'
import { getCouponStatus } from '../couponUtils'
import CouponCard from './CouponCard'
import FavouriteStores from './FavouriteStores'

type DashboardProps = {
  activePage: PageName
  coupons: Coupon[]
  allCoupons: Coupon[]
  orderedCoupons: Coupon[]
  activeCouponCount: number
  totalSavings: number
  expiringCouponCount: number
  search: string
  onAddCoupon: () => void
  onSearchChange: (value: string) => void
  sortBy: CouponSortOption
  onSortByChange: (sortBy: CouponSortOption) => void
  selectedBrandKey: string | null
  onSelectedBrandChange: (brandKey: string | null) => void
  onToggleFavorite: (id: number) => void
  onMarkAsUsed: (id: number) => void
  onEditCoupon: (coupon: Coupon) => void
  onDeleteCoupon: (id: number) => void
  onViewDetails: (coupon: Coupon) => void
}

function Dashboard({
  activePage,
  coupons,
  allCoupons,
  orderedCoupons,
  activeCouponCount,
  totalSavings,
  expiringCouponCount,
  search,
  onAddCoupon,
  onSearchChange,
  sortBy,
  onSortByChange,
  selectedBrandKey,
  onSelectedBrandChange,
  onToggleFavorite,
  onMarkAsUsed,
  onEditCoupon,
  onDeleteCoupon,
  onViewDetails,
}: DashboardProps) {
  function renderCouponGrid(items: Coupon[]) {
    return (
      <section className="coupon-grid">
        {items.map(coupon => (
          <CouponCard
            key={coupon.id}
            coupon={coupon}
            onToggleFavorite={onToggleFavorite}
            onMarkAsUsed={onMarkAsUsed}
            onEditCoupon={onEditCoupon}
            onDeleteCoupon={onDeleteCoupon}
            onViewDetails={onViewDetails}
          />
        ))}
      </section>
    )
  }

  const usedCoupons = coupons.filter(coupon => getCouponStatus(coupon) === 'used')
  const expiredCoupons = coupons.filter(
    coupon => getCouponStatus(coupon) === 'expired'
  )

  const couponContent =
    activePage === 'Favourite Stores' ? (
      <FavouriteStores
        coupons={allCoupons}
        orderedCoupons={orderedCoupons}
        search={search}
        selectedBrandKey={selectedBrandKey}
        onSelectedBrandChange={onSelectedBrandChange}
        onToggleFavorite={onToggleFavorite}
        onMarkAsUsed={onMarkAsUsed}
        onEditCoupon={onEditCoupon}
        onDeleteCoupon={onDeleteCoupon}
        onViewDetails={onViewDetails}
      />
    ) : activePage === 'Archive' ? (
      coupons.length === 0 ? (
        <section className="empty-state">
          <div className="empty-state-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none">
              <path d="M4 7.5h16v13H4z" />
              <path d="M3 3.5h18v4H3zM8 11h8" />
            </svg>
          </div>
          <div>
            <h3>{search.trim() ? 'No archived matches' : 'Your archive is empty'}</h3>
            <p>
              {search.trim()
                ? 'Try another search to find an archived coupon.'
                : 'Used and expired coupons will be kept here for easy reference.'}
            </p>
          </div>
        </section>
      ) : (
        <div className="archive-groups">
          {usedCoupons.length > 0 && (
            <section className="archive-group">
              <div className="archive-heading">
                <h2>Used coupons</h2>
                <span>{usedCoupons.length}</span>
              </div>
              {renderCouponGrid(usedCoupons)}
            </section>
          )}
          {expiredCoupons.length > 0 && (
            <section className="archive-group">
              <div className="archive-heading">
                <h2>Expired coupons</h2>
                <span>{expiredCoupons.length}</span>
              </div>
              {renderCouponGrid(expiredCoupons)}
            </section>
          )}
        </div>
      )
    ) : coupons.length === 0 ? (
      <section className="empty-state">
        <div className="empty-state-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none">
            <path d="M4 7.5h16v13H4z" />
            <path d="M3 3.5h18v4H3zM8 11h8" />
          </svg>
        </div>
        <div>
          <h3>{search.trim() ? 'No matching coupons' : 'Your wallet is ready'}</h3>
          <p>
            {search.trim()
              ? 'Try a different store, title, or discount.'
              : 'Add your first coupon to keep its discount and expiry date close at hand.'}
          </p>
        </div>
      </section>
    ) : (
      renderCouponGrid(coupons)
    )

  return (
    <>
      {activePage === 'Dashboard' && (
        <>
          <section className="welcome">
            <div>
              <p className="eyebrow light">WELCOME TO YOUR WALLET</p>
              <h2>Save more. Shop smarter.</h2>
              <p>All your shopping discounts, organised in one place.</p>
            </div>
            <div className="welcome-symbol" aria-hidden="true">
              %
            </div>
          </section>

          <section className="stats">
            <div className="stat-card">
              <span className="stat-icon blue" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none">
                  <path d="M4 7.5h16v13H4z" />
                  <path d="M3 3.5h18v4H3zM8 11h8" />
                </svg>
              </span>
              <p>Active coupons</p>
              <h3>{activeCouponCount}</h3>
            </div>

            <div className="stat-card">
              <span className="stat-icon orange" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none">
                  <circle cx="12" cy="12" r="8.5" />
                  <path d="M12 7v5l3 2" />
                </svg>
              </span>
              <p>Expiring soon</p>
              <h3>{expiringCouponCount}</h3>
            </div>

            <div className="stat-card">
              <span className="stat-icon green" aria-hidden="true">
                €
              </span>
              <p>Total savings</p>
              <h3>€{totalSavings.toFixed(2)}</h3>
            </div>
          </section>
        </>
      )}

      <section className="section-heading">
        <div>
          {activePage === 'Dashboard' && <h2>Your coupons</h2>}
          <p>
            {activePage === 'Archive'
              ? 'Used and expired coupons are kept here for reference.'
              : 'Keep track of your available discounts.'}
          </p>
        </div>
        <button
          type="button"
          className="primary-button"
          onClick={onAddCoupon}
        >
          + Add coupon
        </button>
      </section>

      <div className="coupon-toolbar">
        <div className="search-box">
          <span aria-hidden="true">⌕</span>
          <input
            type="text"
            aria-label="Search coupons"
            placeholder="Search by store, title, discount, or code..."
            value={search}
            onChange={event => onSearchChange(event.target.value)}
          />
        </div>
        {activePage === 'My Coupons' && (
          <label className="sort-control">
            <span>Sort by</span>
            <select
              aria-label="Sort by"
              value={sortBy}
              onChange={event => {
                const selectedOption = couponSortOptions.find(
                  option => option.value === event.target.value
                )

                if (selectedOption) {
                  onSortByChange(selectedOption.value)
                }
              }}
            >
              {couponSortOptions.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>

      {couponContent}
    </>
  )
}

export default Dashboard
