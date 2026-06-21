// csv.js — export reservations to a CSV file the owner can open in Excel.

import { withDerived } from './db'

function escapeCell(value) {
  const s = value === null || value === undefined ? '' : String(value)
  if (/[",\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`
  return s
}

const COLUMNS = [
  ['Reservation ID', (r) => r.id],
  ['Property', (r, ctx) => ctx.propertyName(r.propertyId)],
  ['Guest', (r) => r.guestName],
  ['Phone', (r) => r.guestPhone],
  ['Email', (r) => r.guestEmail],
  ['Guests', (r) => r.numGuests],
  ['Check-in', (r) => r.checkIn],
  ['Check-out', (r) => r.checkOut],
  ['Nights', (r) => r.nights],
  ['Source', (r) => r.source],
  ['Status', (r) => r.status],
  ['Total (DA)', (r) => r.totalAmount],
  ['Paid (DA)', (r) => r.amountPaid],
  ['Balance (DA)', (r) => r.balanceDue],
  ['Deposit (DA)', (r) => r.deposit],
  ['Payment', (r) => r.paymentStatus],
  ['Created', (r) => r.createdAt],
  ['Notes', (r) => r.notes],
]

/** Build a CSV string from reservations. `properties` is used to resolve names. */
export function reservationsToCsv(reservations, properties = []) {
  const nameMap = new Map(properties.map((p) => [p.id, p.name]))
  const ctx = { propertyName: (id) => nameMap.get(id) || 'Unknown property' }

  const header = COLUMNS.map((c) => escapeCell(c[0])).join(',')
  const rows = reservations
    .map(withDerived)
    .map((r) => COLUMNS.map((c) => escapeCell(c[1](r, ctx))).join(','))
  return [header, ...rows].join('\r\n')
}

/** Trigger a browser download of arbitrary text content. */
export function downloadFile(filename, content, mime = 'text/plain') {
  const blob = new Blob([content], { type: `${mime};charset=utf-8;` })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function timestampForFilename(date = new Date()) {
  const pad = (n) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}
