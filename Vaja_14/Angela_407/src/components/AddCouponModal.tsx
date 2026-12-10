import { useEffect, useRef, useState } from 'react'
import type { ChangeEvent, FormEvent } from 'react'
import { getDateInputValue, getTodayInputValue } from '../couponUtils'
import { compressCouponPhoto } from '../imageUtils'
import { couponCategories } from '../types'
import type { Coupon, CouponFormData } from '../types'

type AddCouponModalProps = {
  coupon?: Coupon
  onSave: (coupon: CouponFormData) => void
  onCancel: () => void
}

const emptyForm: CouponFormData = {
  store: '',
  category: 'Fashion',
  discount: '',
  description: '',
  startDate: '',
  expirationDate: '',
  code: '',
  photo: undefined,
}

function getInitialForm(coupon?: Coupon): CouponFormData {
  if (!coupon) {
    return { ...emptyForm, startDate: getTodayInputValue() }
  }

  return {
    store: coupon.store,
    category: coupon.category,
    discount: coupon.discount,
    description: coupon.description,
    startDate: coupon.startDate
      ? getDateInputValue(coupon.startDate)
      : getTodayInputValue(),
    expirationDate: getDateInputValue(coupon.expires),
    code: coupon.code ?? '',
    photo: coupon.photo,
  }
}

function AddCouponModal({
  coupon,
  onSave,
  onCancel,
}: AddCouponModalProps) {
  const [form, setForm] = useState<CouponFormData>(() => getInitialForm(coupon))
  const [error, setError] = useState('')
  const [photoError, setPhotoError] = useState('')
  const [isProcessingPhoto, setIsProcessingPhoto] = useState(false)
  const cameraInputRef = useRef<HTMLInputElement>(null)
  const uploadInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    function handleEscape(event: KeyboardEvent): void {
      if (event.key === 'Escape') {
        onCancel()
      }
    }

    window.addEventListener('keydown', handleEscape)
    return () => window.removeEventListener('keydown', handleEscape)
  }, [onCancel])

  async function handlePhotoSelection(
    event: ChangeEvent<HTMLInputElement>
  ): Promise<void> {
    const input = event.currentTarget
    const file = input.files?.[0]
    input.value = ''

    if (!file) {
      return
    }

    setPhotoError('')
    setIsProcessingPhoto(true)

    try {
      const photo = await compressCouponPhoto(file)
      setForm(current => ({ ...current, photo }))
    } catch (error) {
      console.error('Unable to process the selected coupon photo.', error)
      setPhotoError(
        error instanceof Error
          ? error.message
          : 'The selected photo could not be processed.'
      )
    } finally {
      setIsProcessingPhoto(false)
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault()

    if (isProcessingPhoto) {
      return
    }

    if (!form.store.trim()) {
      setError('Enter a store name.')
      return
    }

    if (!form.description.trim()) {
      setError('Enter a coupon title.')
      return
    }

    if (!form.discount.trim()) {
      setError('Enter the discount value.')
      return
    }

    if (!form.startDate) {
      setError('Choose a start date.')
      return
    }

    if (!form.expirationDate) {
      setError('Choose an expiration date.')
      return
    }

    if (form.expirationDate < form.startDate) {
      setError('The expiration date must be on or after the start date.')
      return
    }

    onSave({
      ...form,
      store: form.store.trim(),
      discount: form.discount.trim(),
      description: form.description.trim(),
      code: form.code.trim(),
    })
  }

  return (
    <div className="modal-backdrop">
      <section
        className="coupon-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="coupon-modal-title"
      >
        <div className="modal-heading">
          <h2 id="coupon-modal-title">
            {coupon ? 'Edit Coupon' : 'Add a coupon'}
          </h2>
          <p>
            {coupon
              ? 'Update the details of this coupon.'
              : 'Save a new discount to your wallet.'}
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="coupon-form-grid">
            <label className="coupon-form-field full-width">
              <span>Store name</span>
              <input
                autoFocus
                type="text"
                value={form.store}
                onChange={event => {
                  setForm({ ...form, store: event.target.value })
                  setError('')
                }}
                required
              />
            </label>

            <label className="coupon-form-field">
              <span>Category</span>
              <select
                value={form.category}
                onChange={event => {
                  const category = couponCategories.find(
                    option => option === event.target.value
                  )

                  if (category) {
                    setForm({ ...form, category })
                  }
                }}
                required
              >
                {couponCategories.map(category => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </label>

            <label className="coupon-form-field">
              <span>Discount value</span>
              <input
                type="text"
                placeholder="For example, 20% or €5"
                value={form.discount}
                onChange={event => {
                  setForm({ ...form, discount: event.target.value })
                  setError('')
                }}
                required
              />
            </label>

            <label className="coupon-form-field full-width">
              <span>Coupon title</span>
              <input
                type="text"
                value={form.description}
                onChange={event => {
                  setForm({ ...form, description: event.target.value })
                  setError('')
                }}
                required
              />
            </label>

            <label className="coupon-form-field">
              <span>Valid from</span>
              <input
                type="date"
                value={form.startDate}
                onChange={event => {
                  setForm({ ...form, startDate: event.target.value })
                  setError('')
                }}
                required
              />
            </label>

            <label className="coupon-form-field">
              <span>Expiration date</span>
              <input
                type="date"
                value={form.expirationDate}
                onChange={event => {
                  setForm({ ...form, expirationDate: event.target.value })
                  setError('')
                }}
                required
              />
            </label>

            <label className="coupon-form-field">
              <span>Coupon code (optional)</span>
              <input
                type="text"
                value={form.code}
                onChange={event =>
                  setForm({ ...form, code: event.target.value })
                }
              />
            </label>
          </div>

          <section className="coupon-photo-section" aria-label="Coupon photo">
            <div className="coupon-photo-heading">
              <div>
                <h3>Coupon photo <span>(optional)</span></h3>
                <p>Stored on this device with your coupon.</p>
              </div>
              {form.photo && (
                <button
                  type="button"
                  className="photo-remove-button"
                  onClick={() => {
                    setForm(current => ({ ...current, photo: undefined }))
                    setPhotoError('')
                  }}
                  disabled={isProcessingPhoto}
                >
                  Remove photo
                </button>
              )}
            </div>

            <div className="photo-picker-actions">
              <button
                type="button"
                className="photo-picker-button"
                onClick={() => cameraInputRef.current?.click()}
                disabled={isProcessingPhoto}
              >
                Take Photo
              </button>
              <button
                type="button"
                className="photo-picker-button"
                onClick={() => uploadInputRef.current?.click()}
                disabled={isProcessingPhoto}
              >
                Upload Photo
              </button>
              <input
                ref={cameraInputRef}
                className="visually-hidden"
                type="file"
                accept="image/*"
                capture="environment"
                aria-label="Take a coupon photo"
                onChange={handlePhotoSelection}
              />
              <input
                ref={uploadInputRef}
                className="visually-hidden"
                type="file"
                accept="image/*"
                aria-label="Upload a coupon photo"
                onChange={handlePhotoSelection}
              />
            </div>

            {isProcessingPhoto ? (
              <p className="photo-processing-message" role="status">
                Preparing photo...
              </p>
            ) : form.photo ? (
              <div className="coupon-photo-preview">
                <img src={form.photo} alt="Preview of the coupon photo" />
                <span>Choose a photo again to replace it.</span>
              </div>
            ) : (
              <p className="photo-empty-message">No photo selected.</p>
            )}
          </section>

          {error && (
            <p className="coupon-form-error" role="alert">
              {error}
            </p>
          )}

          {photoError && (
            <p className="coupon-form-error" role="alert">
              {photoError}
            </p>
          )}

          <div className="modal-actions">
            <button
              className="cancel-button"
              type="button"
              onClick={onCancel}
            >
              Cancel
            </button>
            <button
              className="primary-button"
              type="submit"
              disabled={isProcessingPhoto}
            >
              {coupon ? 'Save Changes' : 'Save Coupon'}
            </button>
          </div>
        </form>
      </section>
    </div>
  )
}

export default AddCouponModal
