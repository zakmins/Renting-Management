// format.js — all display formatting in one place so the currency / locale
// can be changed without hunting through the codebase.

import { format, parseISO, isValid } from 'date-fns'

const CURRENCY_SUFFIX = 'DA' // Algerian Dinar

/**
 * Format a number as Algerian Dinar: 15000 -> "15,000 DA".
 * Amounts are whole dinars (no decimals shown by default).
 */
export function formatCurrency(amount, { withSuffix = true } = {}) {
  const n = Number(amount) || 0
  const grouped = Math.round(n).toLocaleString('en-US')
  return withSuffix ? `${grouped} ${CURRENCY_SUFFIX}` : grouped
}

/** Short money for tight spaces: 15000 -> "15K", 1500000 -> "1.5M". */
export function formatCompactCurrency(amount) {
  const n = Number(amount) || 0
  if (Math.abs(n) >= 1_000_000) return `${(n / 1_000_000).toFixed(1).replace(/\.0$/, '')}M ${CURRENCY_SUFFIX}`
  if (Math.abs(n) >= 1_000) return `${Math.round(n / 1_000)}K ${CURRENCY_SUFFIX}`
  return `${Math.round(n)} ${CURRENCY_SUFFIX}`
}

/** Coerce an ISO string or Date into a Date, or null if invalid. */
export function toDate(value) {
  if (!value) return null
  if (value instanceof Date) return isValid(value) ? value : null
  const d = typeof value === 'string' ? parseISO(value) : new Date(value)
  return isValid(d) ? d : null
}

/** "Jun 21, 2026" */
export function formatDate(value, pattern = 'MMM d, yyyy') {
  const d = toDate(value)
  return d ? format(d, pattern) : '—'
}

/** "Sat, Jun 21" */
export function formatDateShort(value) {
  return formatDate(value, 'EEE, MMM d')
}

/** "Jun 2026" */
export function formatMonth(value) {
  return formatDate(value, 'MMM yyyy')
}

/** ISO date (yyyy-MM-dd) for <input type="date"> and storage. */
export function toISODate(value) {
  const d = toDate(value)
  return d ? format(d, 'yyyy-MM-dd') : ''
}

/** "1 night" / "3 nights" */
export function pluralizeNights(n) {
  const x = Number(n) || 0
  return `${x} ${x === 1 ? 'night' : 'nights'}`
}

/** "2 guests" / "1 guest" */
export function pluralizeGuests(n) {
  const x = Number(n) || 0
  return `${x} ${x === 1 ? 'guest' : 'guests'}`
}

/** 0.732 -> "73%" */
export function formatPercent(ratio, digits = 0) {
  const n = Number(ratio) || 0
  return `${(n * 100).toFixed(digits)}%`
}

export function initials(name = '') {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('')
}
