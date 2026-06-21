// db.js — the single source of truth for all app data.
//
// Owns persistence (via storage.js), seeding, CRUD for properties /
// reservations / blocked dates / settings, derived-field computation, and the
// double-booking guard. Components never touch storage directly; they read
// through DataContext (which mirrors this module's state) and mutate through
// these functions.

import * as storage from './storage'
import { buildSeedData } from './seed'
import { nightsBetween, rangesOverlap } from './calendar'

const SCHEMA_VERSION = 1

const KEYS = {
  properties: 'properties',
  reservations: 'reservations',
  blockedDates: 'blockedDates',
  settings: 'settings',
  seeded: 'seeded',
}

export const AMENITIES = [
  'WiFi', 'AC', 'Heating', 'Parking', 'Kitchen', 'Pool',
  'Washer', 'TV', 'Breakfast', 'Workspace', 'Pets allowed', 'Elevator',
]

export const BOOKING_SOURCES = ['Direct', 'Airbnb', 'Booking.com', 'Referral', 'Other']

export const RESERVATION_STATUSES = [
  'pending', 'confirmed', 'checked-in', 'checked-out', 'cancelled',
]

export const PROPERTY_COLORS = [
  '#7C3AED', '#2563EB', '#10B981', '#F59E0B', '#EC4899', '#06B6D4', '#F43F5E',
]

export const DEFAULT_SETTINGS = {
  businessName: 'Cozy Stays',
  ownerName: '',
  defaultCheckIn: '14:00',
  defaultCheckOut: '11:00',
  theme: 'dark', // 'light' | 'dark' — dark-first for the violet/charcoal look
}

// ---------------------------------------------------------------------------
// Internal state + tiny pub/sub so React can re-render on any mutation.
// ---------------------------------------------------------------------------
let state = null
const listeners = new Set()

function emit() {
  for (const fn of listeners) fn(state)
}

export function subscribe(fn) {
  listeners.add(fn)
  return () => listeners.delete(fn)
}

/** Cheap unique id with a readable prefix. */
function genId(prefix) {
  const rand = Math.random().toString(36).slice(2, 8)
  const time = Date.now().toString(36).slice(-5)
  return `${prefix}_${time}${rand}`
}

// ---------------------------------------------------------------------------
// Load / seed
// ---------------------------------------------------------------------------
export function init() {
  if (state) return state
  const seeded = storage.read(KEYS.seeded, false)

  if (!seeded) {
    const demo = buildSeedData(new Date())
    state = {
      properties: demo.properties,
      reservations: demo.reservations,
      blockedDates: demo.blockedDates,
      settings: { ...DEFAULT_SETTINGS },
    }
    persistAll()
    storage.write(KEYS.seeded, true)
  } else {
    state = {
      properties: storage.read(KEYS.properties, []),
      reservations: storage.read(KEYS.reservations, []),
      blockedDates: storage.read(KEYS.blockedDates, []),
      settings: { ...DEFAULT_SETTINGS, ...storage.read(KEYS.settings, {}) },
    }
  }
  return state
}

export function getState() {
  return state || init()
}

function persistAll() {
  storage.write(KEYS.properties, state.properties)
  storage.write(KEYS.reservations, state.reservations)
  storage.write(KEYS.blockedDates, state.blockedDates)
  storage.write(KEYS.settings, state.settings)
}

/** Replace a slice, persist just that slice, and notify subscribers. */
function commit(slice, value) {
  state = { ...state, [slice]: value }
  storage.write(KEYS[slice], value)
  emit()
}

// ---------------------------------------------------------------------------
// Derived fields
// ---------------------------------------------------------------------------

/** Compute payment status from amounts. */
export function paymentStatusOf(totalAmount, amountPaid) {
  const total = Number(totalAmount) || 0
  const paid = Number(amountPaid) || 0
  if (total <= 0) return paid > 0 ? 'paid' : 'unpaid'
  if (paid <= 0) return 'unpaid'
  if (paid >= total) return 'paid'
  return 'partial'
}

/** Attach derived fields (nights, balanceDue, paymentStatus) to a reservation. */
export function withDerived(res) {
  if (!res) return res
  const nights = nightsBetween(res.checkIn, res.checkOut)
  const total = Number(res.totalAmount) || 0
  const paid = Number(res.amountPaid) || 0
  const balanceDue = Math.max(0, total - paid)
  return {
    ...res,
    nights,
    balanceDue,
    paymentStatus: paymentStatusOf(total, paid),
  }
}

/** All reservations with derived fields. */
export function getReservations() {
  return getState().reservations.map(withDerived)
}

export function getProperties() {
  return getState().properties
}

export function getBlockedDates() {
  return getState().blockedDates
}

export function getSettings() {
  return getState().settings
}

export function getPropertyById(id) {
  return getState().properties.find((p) => p.id === id) || null
}

// ---------------------------------------------------------------------------
// Availability / double-booking guard
// ---------------------------------------------------------------------------

/**
 * Check whether a date range is free for a property. Returns
 * { available: boolean, conflict?: {type, label, ...} }.
 * Cancelled reservations don't block. Pass ignoreReservationId when editing
 * an existing booking so it doesn't conflict with itself.
 */
export function checkAvailability(propertyId, checkIn, checkOut, opts = {}) {
  const { ignoreReservationId = null, ignoreBlockId = null } = opts
  if (!propertyId || !checkIn || !checkOut) {
    return { available: false, conflict: { type: 'invalid', label: 'Missing dates' } }
  }
  if (nightsBetween(checkIn, checkOut) <= 0) {
    return { available: false, conflict: { type: 'invalid', label: 'Check-out must be after check-in' } }
  }

  for (const r of getState().reservations) {
    if (r.propertyId !== propertyId) continue
    if (r.id === ignoreReservationId) continue
    if (r.status === 'cancelled') continue
    if (rangesOverlap(checkIn, checkOut, r.checkIn, r.checkOut)) {
      return {
        available: false,
        conflict: {
          type: 'reservation',
          label: `${r.guestName} (${r.checkIn} → ${r.checkOut})`,
          reservation: r,
        },
      }
    }
  }

  for (const b of getState().blockedDates) {
    if (b.propertyId !== propertyId) continue
    if (b.id === ignoreBlockId) continue
    // Blocked range end is inclusive of the last blocked night; treat [start, end+1day).
    if (rangesOverlap(checkIn, checkOut, b.start, addOneDay(b.end))) {
      return {
        available: false,
        conflict: {
          type: 'blocked',
          label: b.reason ? `Blocked: ${b.reason}` : 'Blocked dates',
          block: b,
        },
      }
    }
  }

  return { available: true }
}

function addOneDay(isoDate) {
  const d = new Date(isoDate)
  d.setDate(d.getDate() + 1)
  return d.toISOString().slice(0, 10)
}

// ---------------------------------------------------------------------------
// Property CRUD
// ---------------------------------------------------------------------------
export function addProperty(data) {
  const now = new Date().toISOString().slice(0, 10)
  const property = {
    id: genId('prop'),
    name: '',
    location: '',
    address: '',
    coverPhoto: '',
    bedrooms: 1,
    bathrooms: 1,
    beds: 1,
    maxGuests: 2,
    pricePerNight: 0,
    amenities: [],
    description: '',
    colorTag: PROPERTY_COLORS[getState().properties.length % PROPERTY_COLORS.length],
    status: 'active',
    createdAt: now,
    ...data,
  }
  commit('properties', [...getState().properties, property])
  return property
}

export function updateProperty(id, patch) {
  const next = getState().properties.map((p) => (p.id === id ? { ...p, ...patch } : p))
  commit('properties', next)
  return next.find((p) => p.id === id)
}

export function setPropertyStatus(id, status) {
  return updateProperty(id, { status })
}

/** Delete a property and cascade-remove its reservations & blocked dates. */
export function removeProperty(id) {
  commit('properties', getState().properties.filter((p) => p.id !== id))
  commit('reservations', getState().reservations.filter((r) => r.propertyId !== id))
  commit('blockedDates', getState().blockedDates.filter((b) => b.propertyId !== id))
}

// ---------------------------------------------------------------------------
// Reservation CRUD (with overlap guard)
// ---------------------------------------------------------------------------
export function addReservation(data) {
  const check = checkAvailability(data.propertyId, data.checkIn, data.checkOut)
  if (!check.available && data.status !== 'cancelled') {
    const err = new Error(conflictMessage(check.conflict))
    err.conflict = check.conflict
    throw err
  }
  const reservation = {
    id: genId('res'),
    propertyId: '',
    guestName: '',
    guestPhone: '',
    guestEmail: '',
    numGuests: 1,
    checkIn: '',
    checkOut: '',
    totalAmount: 0,
    amountPaid: 0,
    deposit: 0,
    source: 'Direct',
    status: 'confirmed',
    notes: '',
    createdAt: new Date().toISOString().slice(0, 10),
    ...data,
  }
  commit('reservations', [...getState().reservations, reservation])
  return withDerived(reservation)
}

export function updateReservation(id, patch) {
  const existing = getState().reservations.find((r) => r.id === id)
  if (!existing) throw new Error('Reservation not found')
  const merged = { ...existing, ...patch }

  // Only re-validate when dates/property change and the booking is active.
  const datesChanged =
    merged.propertyId !== existing.propertyId ||
    merged.checkIn !== existing.checkIn ||
    merged.checkOut !== existing.checkOut
  if (datesChanged && merged.status !== 'cancelled') {
    const check = checkAvailability(merged.propertyId, merged.checkIn, merged.checkOut, {
      ignoreReservationId: id,
    })
    if (!check.available) {
      const err = new Error(conflictMessage(check.conflict))
      err.conflict = check.conflict
      throw err
    }
  }

  const next = getState().reservations.map((r) => (r.id === id ? merged : r))
  commit('reservations', next)
  return withDerived(merged)
}

export function removeReservation(id) {
  commit('reservations', getState().reservations.filter((r) => r.id !== id))
}

function conflictMessage(conflict) {
  if (!conflict) return 'Those dates are not available.'
  if (conflict.type === 'invalid') return conflict.label
  if (conflict.type === 'blocked') {
    return `Those dates overlap a blocked period — ${conflict.label}. Pick different dates.`
  }
  return `Those dates overlap an existing booking — ${conflict.label}. Pick different dates to avoid a double-booking.`
}

// ---------------------------------------------------------------------------
// Blocked dates CRUD
// ---------------------------------------------------------------------------
export function addBlockedDate(data) {
  const check = checkAvailability(data.propertyId, data.start, addOneDay(data.end), {})
  if (!check.available) {
    const err = new Error(conflictMessage(check.conflict))
    err.conflict = check.conflict
    throw err
  }
  const block = {
    id: genId('blk'),
    propertyId: '',
    start: '',
    end: '',
    reason: '',
    ...data,
  }
  commit('blockedDates', [...getState().blockedDates, block])
  return block
}

export function removeBlockedDate(id) {
  commit('blockedDates', getState().blockedDates.filter((b) => b.id !== id))
}

// ---------------------------------------------------------------------------
// Settings
// ---------------------------------------------------------------------------
export function updateSettings(patch) {
  commit('settings', { ...getState().settings, ...patch })
  return getState().settings
}

// ---------------------------------------------------------------------------
// Backup / restore / reset
// ---------------------------------------------------------------------------
export function exportData() {
  const s = getState()
  return {
    app: 'cozy-stays',
    schemaVersion: SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    properties: s.properties,
    reservations: s.reservations,
    blockedDates: s.blockedDates,
    settings: s.settings,
  }
}

/** Validate & replace the whole database from an imported object. */
export function importData(obj) {
  if (!obj || typeof obj !== 'object') throw new Error('Invalid backup file.')
  if (!Array.isArray(obj.properties) || !Array.isArray(obj.reservations)) {
    throw new Error('This file does not look like a Cozy Stays backup.')
  }
  state = {
    properties: obj.properties,
    reservations: obj.reservations,
    blockedDates: Array.isArray(obj.blockedDates) ? obj.blockedDates : [],
    settings: { ...DEFAULT_SETTINGS, ...(obj.settings || {}) },
  }
  persistAll()
  storage.write(KEYS.seeded, true)
  emit()
  return state
}

/** Wipe demo (or any) data and start from an empty database. */
export function clearAllData() {
  state = {
    properties: [],
    reservations: [],
    blockedDates: [],
    settings: { ...getState().settings }, // keep the owner's preferences
  }
  persistAll()
  storage.write(KEYS.seeded, true)
  emit()
  return state
}

/** Full factory reset: clear storage and re-seed demo data. */
export function resetEverything() {
  storage.clearAll()
  state = null
  return init()
}
