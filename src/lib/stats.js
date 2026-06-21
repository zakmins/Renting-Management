// stats.js — pure analytics over reservations/properties for the Dashboard,
// Finances and Guests pages. All money is in DA; occupancy counts only active
// (non-cancelled) stays.

import {
  startOfMonth,
  endOfMonth,
  subMonths,
  isWithinInterval,
  parseISO,
  isValid,
  format,
} from 'date-fns'
import { nightsInMonth, daysInMonth } from './calendar'

const counts = (res) => res.filter((r) => r.status !== 'cancelled')

/** Sum of amountPaid across non-cancelled reservations. */
export function totalCollected(reservations) {
  return counts(reservations).reduce((s, r) => s + (Number(r.amountPaid) || 0), 0)
}

/** Sum of outstanding balances (non-cancelled). */
export function totalOutstanding(reservations) {
  return counts(reservations).reduce((s, r) => s + (Number(r.balanceDue) || 0), 0)
}

/** Total booked value (non-cancelled). */
export function totalBooked(reservations) {
  return counts(reservations).reduce((s, r) => s + (Number(r.totalAmount) || 0), 0)
}

/** Revenue collected within a given month, attributed by check-in date. */
export function collectedInMonth(reservations, monthDate) {
  const start = startOfMonth(monthDate)
  const end = endOfMonth(monthDate)
  return counts(reservations)
    .filter((r) => {
      const d = parseISO(r.checkIn)
      return isValid(d) && isWithinInterval(d, { start, end })
    })
    .reduce((s, r) => s + (Number(r.amountPaid) || 0), 0)
}

/**
 * Occupancy rate for a month across the given properties:
 * (booked nights this month) / (available property-nights this month).
 */
export function occupancyForMonth(reservations, properties, monthDate) {
  const activeProps = properties.filter((p) => p.status === 'active')
  if (activeProps.length === 0) return 0
  const propIds = new Set(activeProps.map((p) => p.id))
  const nightsPerProp = daysInMonth(monthDate)
  const available = activeProps.length * nightsPerProp

  const booked = counts(reservations)
    .filter((r) => propIds.has(r.propertyId))
    .reduce((s, r) => s + nightsInMonth(r.checkIn, r.checkOut, monthDate), 0)

  return available > 0 ? Math.min(1, booked / available) : 0
}

/** Booked nights for a single property in a month. */
export function propertyOccupancy(reservations, propertyId, monthDate) {
  const nights = counts(reservations)
    .filter((r) => r.propertyId === propertyId)
    .reduce((s, r) => s + nightsInMonth(r.checkIn, r.checkOut, monthDate), 0)
  const available = daysInMonth(monthDate)
  return { nights, available, rate: available ? Math.min(1, nights / available) : 0 }
}

/** Revenue series for the last N months (collected, by check-in month). */
export function revenueSeries(reservations, months = 6, now = new Date()) {
  const series = []
  for (let i = months - 1; i >= 0; i--) {
    const m = subMonths(now, i)
    series.push({
      key: format(m, 'yyyy-MM'),
      label: format(m, 'MMM'),
      revenue: collectedInMonth(reservations, m),
    })
  }
  return series
}

/** Occupancy % per property for a month (for the bar chart). */
export function occupancyByProperty(reservations, properties, monthDate) {
  return properties
    .filter((p) => p.status === 'active')
    .map((p) => {
      const { rate, nights } = propertyOccupancy(reservations, p.id, monthDate)
      return { id: p.id, name: p.name, color: p.colorTag, occupancy: Math.round(rate * 100), nights }
    })
}

/** Revenue collected grouped by property. */
export function revenueByProperty(reservations, properties) {
  return properties
    .map((p) => {
      const rows = counts(reservations).filter((r) => r.propertyId === p.id)
      return {
        id: p.id,
        name: p.name,
        color: p.colorTag,
        collected: rows.reduce((s, r) => s + (Number(r.amountPaid) || 0), 0),
        outstanding: rows.reduce((s, r) => s + (Number(r.balanceDue) || 0), 0),
        bookings: rows.length,
      }
    })
    .sort((a, b) => b.collected - a.collected)
}

/** Revenue collected grouped by booking source. */
export function revenueBySource(reservations) {
  const map = new Map()
  for (const r of counts(reservations)) {
    const k = r.source || 'Other'
    map.set(k, (map.get(k) || 0) + (Number(r.amountPaid) || 0))
  }
  return [...map.entries()]
    .map(([source, value]) => ({ source, value }))
    .sort((a, b) => b.value - a.value)
}

/**
 * Build a guest directory keyed by name+phone, with stay history and totals.
 */
export function buildGuestDirectory(reservations) {
  const map = new Map()
  for (const r of reservations) {
    if (r.status === 'cancelled') continue
    const key = `${r.guestName.trim().toLowerCase()}|${(r.guestPhone || '').replace(/\s/g, '')}`
    if (!map.has(key)) {
      map.set(key, {
        key,
        name: r.guestName,
        phone: r.guestPhone,
        email: r.guestEmail || '',
        stays: [],
        totalSpent: 0,
        totalNights: 0,
      })
    }
    const g = map.get(key)
    g.stays.push(r)
    g.totalSpent += Number(r.amountPaid) || 0
    g.totalNights += Number(r.nights) || 0
    if (!g.email && r.guestEmail) g.email = r.guestEmail
  }
  return [...map.values()]
    .map((g) => ({
      ...g,
      visits: g.stays.length,
      returning: g.stays.length > 1,
      lastStay: g.stays
        .map((s) => s.checkIn)
        .sort()
        .at(-1),
    }))
    .sort((a, b) => b.totalSpent - a.totalSpent)
}
