import { Phone, Users, Moon, ArrowRight } from 'lucide-react'
import { StatusBadge, PaymentBadge } from './ui'
import { formatCurrency, formatDateShort, initials, pluralizeNights } from '../lib/format'

function Avatar({ name, color = '#7C3AED' }) {
  return (
    <div
      className="grid place-items-center h-10 w-10 rounded-full text-sm font-bold text-cream-50 shrink-0"
      style={{ backgroundColor: color }}
    >
      {initials(name) || '?'}
    </div>
  )
}

/**
 * Compact, clickable reservation row used in lists (Reservations, PropertyDetail,
 * Dashboard). `propertyName`/`propertyColor` are resolved by the caller.
 */
export default function ReservationRow({ reservation: r, propertyName, propertyColor, onClick, showProperty = true }) {
  return (
    <button
      onClick={onClick}
      className="w-full text-left flex items-center gap-3 sm:gap-4 rounded-2xl px-3 sm:px-4 py-3 hover:bg-cream-100 dark:hover:bg-night-400 transition-colors group"
    >
      <Avatar name={r.guestName} color={propertyColor} />

      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="font-bold text-brown-900 dark:text-cream-100 truncate">{r.guestName}</span>
          {r.paymentStatus !== 'paid' && <PaymentBadge status={r.paymentStatus} />}
        </div>
        <div className="mt-0.5 flex items-center gap-x-3 gap-y-0.5 flex-wrap text-xs text-brown-400 dark:text-brown-100">
          {showProperty && propertyName && (
            <span className="inline-flex items-center gap-1 font-semibold text-brown-500 dark:text-brown-100">
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: propertyColor }} />
              {propertyName}
            </span>
          )}
          <span className="inline-flex items-center gap-1">
            {formatDateShort(r.checkIn)} <ArrowRight className="h-3 w-3" /> {formatDateShort(r.checkOut)}
          </span>
          <span className="inline-flex items-center gap-1">
            <Moon className="h-3 w-3" /> {pluralizeNights(r.nights)}
          </span>
          <span className="hidden sm:inline-flex items-center gap-1">
            <Users className="h-3 w-3" /> {r.numGuests}
          </span>
        </div>
      </div>

      <div className="text-right shrink-0">
        <div className="font-bold text-brown-900 dark:text-cream-100">{formatCurrency(r.totalAmount)}</div>
        <div className="mt-1 flex justify-end">
          <StatusBadge status={r.status} />
        </div>
      </div>
    </button>
  )
}
