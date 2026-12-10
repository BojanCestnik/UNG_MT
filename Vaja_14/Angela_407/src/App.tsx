import { useEffect, useMemo, useState } from 'react'
import AddCouponModal from './components/AddCouponModal'
import CouponDetailsModal from './components/CouponDetailsModal'
import Dashboard from './components/Dashboard'
import Header from './components/Header'
import SavingsModal from './components/SavingsModal'
import Sidebar from './components/Sidebar'
import {
  formatDateForDisplay,
  getCouponStatus,
  getDaysUntilDate,
  getTodayInputValue,
} from './couponUtils'
import { isStoredCouponPhoto } from './imageUtils'
import { couponCategories } from './types'
import type {
  Coupon,
  CouponFormData,
  CouponSortOption,
  PageName,
} from './types'
import './App.css'

const STORAGE_KEY = 'shopwallet-coupons'

function getBrandKey(store: string): string {
  return store.trim().toLowerCase()
}

const developmentFixtureSignatures = [
  {
    id: 1,
    store: 'Zara',
    description: 'Discount on your next purchase',
    discount: '20%',
    category: 'Fashion',
    expires: '10 Nov 2026',
  },
  {
    id: 2,
    store: 'dm',
    description: 'Discount on selected products',
    discount: '€5',
    category: 'Beauty',
    expires: '12 Nov 2026',
  },
  {
    id: 3,
    store: 'Nike',
    description: 'Special online shopping offer',
    discount: '15%',
    category: 'Sports',
    expires: '20 Nov 2026',
  },
] as const

type CouponLoadResult = {
  coupons: Coupon[]
  canPersist: boolean
}

function isDevelopmentFixture(coupon: Coupon): boolean {
  return developmentFixtureSignatures.some(
    fixture =>
      coupon.id === fixture.id &&
      coupon.store === fixture.store &&
      coupon.description === fixture.description &&
      coupon.discount === fixture.discount &&
      coupon.category === fixture.category &&
      coupon.expires === fixture.expires
  )
}

function isCoupon(value: unknown): value is Coupon {
  return (
    typeof value === 'object' &&
    value !== null &&
    !Array.isArray(value) &&
    'id' in value &&
    typeof value.id === 'number' &&
    Number.isInteger(value.id) &&
    value.id > 0 &&
    'store' in value &&
    typeof value.store === 'string' &&
    value.store.trim().length > 0 &&
    'description' in value &&
    typeof value.description === 'string' &&
    'discount' in value &&
    typeof value.discount === 'string' &&
    'category' in value &&
    couponCategories.some(category => category === value.category) &&
    'expires' in value &&
    typeof value.expires === 'string' &&
    getDaysUntilDate(value.expires) !== undefined &&
    (!('startDate' in value) ||
      (typeof value.startDate === 'string' &&
        getDaysUntilDate(value.startDate) !== undefined)) &&
    'daysLeft' in value &&
    typeof value.daysLeft === 'number' &&
    Number.isFinite(value.daysLeft) &&
    'favorite' in value &&
    typeof value.favorite === 'boolean' &&
    'used' in value &&
    typeof value.used === 'boolean' &&
    (!('savings' in value) ||
      (typeof value.savings === 'number' &&
        Number.isFinite(value.savings) &&
        value.savings >= 0)) &&
    (!('code' in value) || typeof value.code === 'string') &&
    (!('photo' in value) || isStoredCouponPhoto(value.photo))
  )
}

function refreshCouponExpiry(coupons: Coupon[]): Coupon[] {
  return coupons.map(coupon => {
    const daysLeft = getDaysUntilDate(coupon.expires)
    return daysLeft === undefined ? coupon : { ...coupon, daysLeft }
  })
}

function sortCoupons(
  coupons: Coupon[],
  sortBy: CouponSortOption,
  referenceDate: string
): Coupon[] {
  return [...coupons].sort((first, second) => {
    if (sortBy === 'store-asc' || sortBy === 'store-desc') {
      const storeOrder = first.store.localeCompare(second.store, undefined, {
        sensitivity: 'base',
      })
      const orderedStoreResult =
        sortBy === 'store-asc' ? storeOrder : -storeOrder

      return orderedStoreResult || first.id - second.id
    }

    const firstDaysLeft =
      getDaysUntilDate(first.expires, referenceDate) ?? first.daysLeft
    const secondDaysLeft =
      getDaysUntilDate(second.expires, referenceDate) ?? second.daysLeft
    const firstIsExpired = firstDaysLeft < 0
    const secondIsExpired = secondDaysLeft < 0

    if (firstIsExpired !== secondIsExpired) {
      return firstIsExpired ? 1 : -1
    }

    const expirationOrder = firstDaysLeft - secondDaysLeft

    if (expirationOrder === 0) {
      return first.id - second.id
    }

    return sortBy === 'expiration-soonest'
      ? expirationOrder
      : -expirationOrder
  })
}

function loadCoupons(): CouponLoadResult {
  if (typeof window === 'undefined') {
    return { coupons: [], canPersist: false }
  }

  let savedCoupons: string | null

  try {
    savedCoupons = window.localStorage.getItem(STORAGE_KEY)
  } catch (error) {
    console.error('Unable to read ShopWallet coupons from localStorage.', error)
    return { coupons: [], canPersist: false }
  }

  if (savedCoupons === null) {
    return { coupons: [], canPersist: true }
  }

  try {
    const parsed: unknown = JSON.parse(savedCoupons)

    if (Array.isArray(parsed)) {
      const validCoupons = parsed.filter(isCoupon)
      const hasUniqueIds =
        new Set(validCoupons.map(coupon => coupon.id)).size ===
        validCoupons.length

      if (validCoupons.length === parsed.length && hasUniqueIds) {
        const userCoupons = validCoupons.filter(
          coupon => !isDevelopmentFixture(coupon)
        )

        return {
          coupons: refreshCouponExpiry(userCoupons),
          canPersist: true,
        }
      }
    }

    console.warn('Saved ShopWallet coupons were invalid; preserving saved data.')
  } catch (error) {
    console.warn('Saved ShopWallet coupons could not be parsed.', error)
  }

  return { coupons: [], canPersist: false }
}

function App() {
  const [initialLoad] = useState(loadCoupons)
  const [coupons, setCoupons] = useState<Coupon[]>(initialLoad.coupons)
  const [canPersistCoupons, setCanPersistCoupons] = useState(
    initialLoad.canPersist
  )
  const [today, setToday] = useState(getTodayInputValue)
  const [search, setSearch] = useState('')
  const [activePage, setActivePage] = useState<PageName>('Dashboard')
  const [sortBy, setSortBy] =
    useState<CouponSortOption>('expiration-soonest')
  const [isAddCouponOpen, setIsAddCouponOpen] = useState(false)
  const [couponToMarkUsed, setCouponToMarkUsed] = useState<Coupon | null>(null)
  const [couponForDetails, setCouponForDetails] = useState<Coupon | null>(null)
  const [selectedFavouriteBrandKey, setSelectedFavouriteBrandKey] = useState<
    string | null
  >(null)
  const [couponBeingEdited, setCouponBeingEdited] = useState<Coupon | null>(
    null
  )
  const [storageError, setStorageError] = useState('')

  useEffect(() => {
    if (!canPersistCoupons) {
      return
    }

    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(coupons))
      setStorageError('')
    } catch (error) {
      console.error('Unable to save ShopWallet coupons to localStorage.', error)
      setStorageError(
        'The latest changes could not be saved in this browser. Try removing the photo or choosing a smaller one. Keep this page open until you resolve the storage issue.'
      )
    }
  }, [coupons, canPersistCoupons])

  useEffect(() => {
    const now = new Date()
    const nextMidnight = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate() + 1
    )
    const timeoutId = window.setTimeout(
      () => setToday(getTodayInputValue()),
      nextMidnight.getTime() - now.getTime()
    )

    return () => window.clearTimeout(timeoutId)
  }, [today])

  function updateCoupons(updater: (current: Coupon[]) => Coupon[]): void {
    setCanPersistCoupons(true)
    setCoupons(updater)
  }

  const availableCoupons = useMemo(
    () =>
      coupons.filter(coupon => {
        const status = getCouponStatus(coupon, today)
        return status === 'active' || status === 'upcoming'
      }),
    [coupons, today]
  )

  const activeCoupons = useMemo(
    () =>
      coupons.filter(coupon => getCouponStatus(coupon, today) === 'active'),
    [coupons, today]
  )

  const totalSavings = useMemo(
    () =>
      coupons.reduce(
        (total, coupon) =>
          coupon.used ? total + (coupon.savings ?? 0) : total,
        0
      ),
    [coupons]
  )

  const pageCoupons = useMemo(() => {
    if (activePage === 'Archive') {
      return coupons.filter(coupon => {
        const status = getCouponStatus(coupon, today)
        return status === 'used' || status === 'expired'
      })
    }

    if (activePage === 'Favourite Stores') {
      return coupons.filter(coupon => coupon.favorite)
    }

    return availableCoupons
  }, [activePage, availableCoupons, coupons, today])

  const orderedCoupons = useMemo(
    () => sortCoupons(coupons, sortBy, today),
    [coupons, sortBy, today]
  )

  const filteredCoupons = useMemo(() => {
    const searchTerm = search.trim().toLowerCase()

    return sortCoupons(
      pageCoupons.filter(coupon =>
        `${coupon.store} ${coupon.description} ${coupon.discount} ${coupon.code ?? ''}`
          .toLowerCase()
          .includes(searchTerm)
      ),
      sortBy,
      today
    )
  }, [pageCoupons, search, sortBy, today])

  function toggleFavorite(id: number): void {
    const coupon = coupons.find(item => item.id === id)

    if (
      coupon?.favorite &&
      selectedFavouriteBrandKey === getBrandKey(coupon.store) &&
      !coupons.some(
        item =>
          item.id !== id &&
          item.favorite &&
          getBrandKey(item.store) === selectedFavouriteBrandKey
      )
    ) {
      setSelectedFavouriteBrandKey(null)
    }

    updateCoupons(current =>
      current.map(coupon =>
        coupon.id === id
          ? { ...coupon, favorite: !coupon.favorite }
          : coupon
      )
    )
  }

  function markAsUsed(id: number): void {
    const coupon = coupons.find(item => item.id === id)

    if (coupon && getCouponStatus(coupon, today) === 'active') {
      setCouponToMarkUsed(coupon)
    }
  }

  function viewCouponDetails(coupon: Coupon): void {
    setCouponForDetails(coupon)
  }

  function confirmSavings(savings?: number): void {
    if (!couponToMarkUsed) {
      return
    }

    const couponId = couponToMarkUsed.id
    updateCoupons(current =>
      current.map(coupon => {
        if (
          coupon.id !== couponId ||
          getCouponStatus(coupon, today) !== 'active'
        ) {
          return coupon
        }

        const updatedCoupon = { ...coupon, used: true }

        if (savings === undefined) {
          delete updatedCoupon.savings
        } else {
          updatedCoupon.savings = savings
        }

        return updatedCoupon
      })
    )
    setCouponToMarkUsed(null)
  }

  function addCoupon(formData: CouponFormData): void {
    updateCoupons(current => {
      const id =
        current.reduce((highestId, coupon) => Math.max(highestId, coupon.id), 0) +
        1
      const coupon: Coupon = {
        id,
        store: formData.store,
        description: formData.description,
        discount: formData.discount,
        category: formData.category,
        startDate: formData.startDate,
        expires: formatDateForDisplay(formData.expirationDate),
        daysLeft: getDaysUntilDate(formData.expirationDate) ?? 0,
        favorite: false,
        used: false,
        ...(formData.code ? { code: formData.code } : {}),
        ...(formData.photo ? { photo: formData.photo } : {}),
      }

      return [...current, coupon]
    })
    setSearch('')
    setActivePage('My Coupons')
    setIsAddCouponOpen(false)
  }

  function changePage(page: PageName): void {
    if (page !== 'Favourite Stores') {
      setSelectedFavouriteBrandKey(null)
    }

    setActivePage(page)
  }

  function editCoupon(coupon: Coupon): void {
    setIsAddCouponOpen(false)
    setCouponBeingEdited(coupon)
  }

  function saveCoupon(formData: CouponFormData): void {
    if (couponBeingEdited) {
      const editedCouponId = couponBeingEdited.id

      if (
        selectedFavouriteBrandKey &&
        !coupons.some(
          coupon =>
            coupon.favorite &&
            getBrandKey(
              coupon.id === editedCouponId ? formData.store : coupon.store
            ) === selectedFavouriteBrandKey
        )
      ) {
        setSelectedFavouriteBrandKey(null)
      }

      updateCoupons(current =>
        current.map(coupon => {
          if (coupon.id !== editedCouponId) {
            return coupon
          }

          const updatedCoupon: Coupon = {
            ...coupon,
            store: formData.store,
            description: formData.description,
            discount: formData.discount,
            category: formData.category,
            startDate: formData.startDate,
            expires: formatDateForDisplay(formData.expirationDate),
            daysLeft: getDaysUntilDate(formData.expirationDate) ?? 0,
          }

          if (formData.code) {
            updatedCoupon.code = formData.code
          } else {
            delete updatedCoupon.code
          }

          if (formData.photo) {
            updatedCoupon.photo = formData.photo
          } else {
            delete updatedCoupon.photo
          }

          return updatedCoupon
        })
      )
      setCouponBeingEdited(null)
      return
    }

    addCoupon(formData)
  }

  function deleteCoupon(id: number): void {
    const coupon = coupons.find(item => item.id === id)

    if (
      coupon &&
      window.confirm(`Permanently delete the ${coupon.store} coupon?`)
    ) {
      if (
        selectedFavouriteBrandKey === getBrandKey(coupon.store) &&
        !coupons.some(
          item =>
            item.id !== id &&
            item.favorite &&
            getBrandKey(item.store) === selectedFavouriteBrandKey
        )
      ) {
        setSelectedFavouriteBrandKey(null)
      }

      updateCoupons(current => current.filter(item => item.id !== id))
    }
  }

  function closeCouponModal(): void {
    setIsAddCouponOpen(false)
    setCouponBeingEdited(null)
  }

  return (
    <div className="app">
      <Sidebar activePage={activePage} onPageChange={changePage} />

      <main className="main-content">
        <Header pageTitle={activePage} />
        {storageError && (
          <p className="storage-error" role="alert">
            {storageError}
          </p>
        )}
        <Dashboard
          activePage={activePage}
          coupons={filteredCoupons}
          allCoupons={coupons}
          orderedCoupons={orderedCoupons}
          activeCouponCount={activeCoupons.length}
          totalSavings={totalSavings}
          expiringCouponCount={
            activeCoupons.filter(coupon => {
              const daysLeft =
                getDaysUntilDate(coupon.expires, today) ?? coupon.daysLeft
              return daysLeft >= 0 && daysLeft <= 3
            }).length
          }
          search={search}
          onAddCoupon={() => setIsAddCouponOpen(true)}
          onSearchChange={setSearch}
          sortBy={sortBy}
          onSortByChange={setSortBy}
          selectedBrandKey={selectedFavouriteBrandKey}
          onSelectedBrandChange={setSelectedFavouriteBrandKey}
          onToggleFavorite={toggleFavorite}
          onMarkAsUsed={markAsUsed}
          onEditCoupon={editCoupon}
          onDeleteCoupon={deleteCoupon}
          onViewDetails={viewCouponDetails}
        />
      </main>

      {(isAddCouponOpen || couponBeingEdited !== null) && (
        <AddCouponModal
          key={couponBeingEdited?.id ?? 'new-coupon'}
          coupon={couponBeingEdited ?? undefined}
          onSave={saveCoupon}
          onCancel={closeCouponModal}
        />
      )}

      {couponToMarkUsed && (
        <SavingsModal
          onConfirm={confirmSavings}
          onCancel={() => setCouponToMarkUsed(null)}
        />
      )}

      {couponForDetails && (
        <CouponDetailsModal
          coupon={couponForDetails}
          onClose={() => setCouponForDetails(null)}
        />
      )}
    </div>
  )
}

export default App
