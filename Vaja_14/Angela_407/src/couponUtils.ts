import type { CouponStatus } from './types'

type CouponDateFields = {
  used: boolean
  startDate?: string
  expires: string
  daysLeft: number
}

const monthNames = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
]

function parseDate(
  value: string
): { year: number; month: number; day: number } | undefined {
  const isoMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  const displayMatch = /^(\d{1,2}) ([A-Za-z]{3}) (\d{4})$/.exec(value)
  let year: number
  let month: number
  let day: number

  if (isoMatch) {
    year = Number(isoMatch[1])
    month = Number(isoMatch[2]) - 1
    day = Number(isoMatch[3])
  } else if (displayMatch) {
    const monthIndex = monthNames.indexOf(displayMatch[2])

    if (monthIndex < 0) {
      return undefined
    }

    day = Number(displayMatch[1])
    month = monthIndex
    year = Number(displayMatch[3])
  } else {
    return undefined
  }

  const date = new Date(Date.UTC(year, month, day))

  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month ||
    date.getUTCDate() !== day
  ) {
    return undefined
  }

  return { year, month, day }
}

export function getTodayInputValue(): string {
  const today = new Date()
  const year = today.getFullYear()
  const month = String(today.getMonth() + 1).padStart(2, '0')
  const day = String(today.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

export function getDateInputValue(value: string): string {
  const date = parseDate(value)

  if (!date) {
    return ''
  }

  const month = String(date.month + 1).padStart(2, '0')
  const day = String(date.day).padStart(2, '0')

  return `${date.year}-${month}-${day}`
}

export function getDaysUntilDate(
  value: string,
  referenceDate = getTodayInputValue()
): number | undefined {
  const date = parseDate(value)
  const today = parseDate(referenceDate)

  if (!date || !today) {
    return undefined
  }

  const targetDay = Date.UTC(date.year, date.month, date.day)
  const todayDay = Date.UTC(today.year, today.month, today.day)

  return Math.round((targetDay - todayDay) / 86_400_000)
}

export function formatDateForDisplay(value: string): string {
  const date = parseDate(value)

  if (!date) {
    return value
  }

  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(date.year, date.month, date.day))
}

export function getCouponStatus(
  coupon: CouponDateFields,
  referenceDate = getTodayInputValue()
): CouponStatus {
  if (coupon.used) {
    return 'used'
  }

  const daysUntilExpiration =
    getDaysUntilDate(coupon.expires, referenceDate) ?? coupon.daysLeft

  if (daysUntilExpiration < 0) {
    return 'expired'
  }

  if (
    coupon.startDate &&
    (getDaysUntilDate(coupon.startDate, referenceDate) ?? 0) > 0
  ) {
    return 'upcoming'
  }

  return 'active'
}
