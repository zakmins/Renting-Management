// calendar.js — pure date-range logic: overlaps, occupancy, month grids.
// Convention: a stay occupies nights [checkIn, checkOut). The guest sleeps on
// checkIn .. (checkOut - 1) and leaves on checkOut, so checkOut is free for a
// new arrival the same day (standard hotel turnover). All comparisons use this.

import {
  differenceInCalendarDays,
  eachDayOfInterval,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  isWithinInterval,
  max,
  min,
  parseISO,
  isValid,
} from 'date-fns'

function d(value) {
  if (value instanceof Date) return value
  const p = parseISO(value)
  return isValid(p) ? p : new Date(NaN)
}

/** Whole nights between two ISO dates (checkOut - checkIn). */
export function nightsBetween(checkIn, checkOut) {
  const a = d(checkIn)
  const b = d(checkOut)
  if (!isValid(a) || !isValid(b)) return 0
  return Math.max(0, differenceInCalendarDays(b, a))
}

/**
 * Do two stays overlap? Half-open ranges [in, out), so a checkout on the same
 * day as the next checkin is NOT an overlap.
 */
export function rangesOverlap(aIn, aOut, bIn, bOut) {
  const a1 = d(aIn).getTime()
  const a2 = d(aOut).getTime()
  const b1 = d(bIn).getTime()
  const b2 = d(bOut).getTime()
  return a1 < b2 && b1 < a2
}

/** True if `day` (a Date) is a night occupied by stay [checkIn, checkOut). */
export function dayInStay(day, checkIn, checkOut) {
  const t = day.getTime()
  return t >= d(checkIn).getTime() && t < d(checkOut).getTime()
}

/**
 * Build a calendar month grid (array of weeks, each 7 Days) padded to whole
 * weeks starting Monday — for rendering a month view.
 */
export function monthGrid(monthDate, weekStartsOn = 1) {
  const first = startOfMonth(monthDate)
  const last = endOfMonth(monthDate)
  const gridStart = startOfWeek(first, { weekStartsOn })
  const gridEnd = endOfWeek(last, { weekStartsOn })
  const days = eachDayOfInterval({ start: gridStart, end: gridEnd })
  const weeks = []
  for (let i = 0; i < days.length; i += 7) weeks.push(days.slice(i, i + 7))
  return weeks
}

/**
 * Nights of a stay that fall within a given month — used for accurate
 * per-month occupancy when a stay straddles a month boundary.
 */
export function nightsInMonth(checkIn, checkOut, monthDate) {
  const mStart = startOfMonth(monthDate)
  const mEnd = endOfMonth(monthDate)
  const sIn = d(checkIn)
  const sOutExclusive = d(checkOut)
  if (!isValid(sIn) || !isValid(sOutExclusive)) return 0
  // Stay nights are [sIn, sOutExclusive). Clamp to the month's nights.
  const start = max([sIn, mStart])
  const lastNight = min([sOutExclusive, new Date(mEnd.getTime() + 86400000)])
  const n = differenceInCalendarDays(lastNight, start)
  return Math.max(0, n)
}

/** Number of nights (days) in a month. */
export function daysInMonth(monthDate) {
  return differenceInCalendarDays(
    new Date(endOfMonth(monthDate).getTime() + 86400000),
    startOfMonth(monthDate)
  )
}

export { isWithinInterval, startOfMonth, endOfMonth }
