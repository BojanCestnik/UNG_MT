import type { Coupon } from '../types'
import {
  formatDateForDisplay,
  getCouponStatus,
  getDaysUntilDate,
} from '../couponUtils'

type CouponCardProps = {
  coupon: Coupon
  onToggleFavorite: (id: number) => void
  onMarkAsUsed: (id: number) => void
  onEditCoupon: (coupon: Coupon) => void
  onDeleteCoupon: (id: number) => void
  onViewDetails: (coupon: Coupon) => void
}

function CouponCard({
  coupon,
  onToggleFavorite,
  onMarkAsUsed,
  onEditCoupon,
  onDeleteCoupon,
  onViewDetails,
}: CouponCardProps) {
  const status = getCouponStatus(coupon)
  const daysLeft = getDaysUntilDate(coupon.expires) ?? coupon.daysLeft
  const isExpiringSoon =
    status === 'active' && daysLeft >= 0 && daysLeft <= 3

  return (
    <article className={`coupon-card is-${status}`}>
      <div className="coupon-top">
        <span className="category">{coupon.category}</span>
        <button
          type="button"
          className={`favorite ${coupon.favorite ? 'is-favorite' : ''}`}
          onClick={() => onToggleFavorite(coupon.id)}
          aria-label={
            coupon.favorite
              ? `Remove ${coupon.store} from favourites`
              : `Add ${coupon.store} to favourites`
          }
          aria-pressed={coupon.favorite}
        >
          {coupon.favorite ? '♥' : '♡'}
        </button>
      </div>

      <div className="coupon-title-row">
        <h3>{coupon.store}</h3>
        {coupon.photo && (
          <img
            className="coupon-photo-thumbnail"
            src={coupon.photo}
            alt={`${coupon.store} coupon`}
          />
        )}
      </div>
      <p className="coupon-description">{coupon.description}</p>

      {coupon.code && (
        <div className="coupon-code">
          <span>CODE</span>
          <strong>{coupon.code}</strong>
        </div>
      )}

      {coupon.discount && (
        <div className="discount">
          {coupon.discount} <span>OFF</span>
        </div>
      )}

      <div className="coupon-footer">
        <div>
          <span className="expiry-label">EXPIRES</span>
          <p>{coupon.expires}</p>
        </div>
        <span
          className={`expiry-badge ${status === 'active' && isExpiringSoon ? 'warning' : status}`}
        >
          {status === 'used'
            ? 'Used'
            : status === 'expired'
              ? 'Expired'
              : status === 'upcoming'
                ? `Starts ${formatDateForDisplay(coupon.startDate ?? '')}`
                : daysLeft === 0
                  ? 'Expires today'
                  : `${daysLeft} days left`}
        </span>
      </div>

      <div className="coupon-actions">
        <button
          type="button"
          className="coupon-action-button edit-coupon-button"
          onClick={() => onEditCoupon(coupon)}
          aria-label={`Edit ${coupon.store} coupon`}
        >
          Edit
        </button>
        <button
          type="button"
          className="coupon-action-button delete-coupon-button"
          onClick={() => onDeleteCoupon(coupon.id)}
          aria-label={`Delete ${coupon.store} coupon`}
        >
          Delete
        </button>
        <button
          type="button"
          className="coupon-action-button view-details-button"
          onClick={() => onViewDetails(coupon)}
          aria-label={`View details for ${coupon.store} coupon`}
        >
          View Details
        </button>
      </div>

      <button
        type="button"
        className="used-button"
        onClick={() => onMarkAsUsed(coupon.id)}
        disabled={status !== 'active'}
      >
        {status === 'used'
          ? 'Already used'
          : status === 'expired'
            ? 'Expired'
            : status === 'upcoming'
              ? 'Not active yet'
              : 'Mark as used'}
      </button>
    </article>
  )
}

export default CouponCard
