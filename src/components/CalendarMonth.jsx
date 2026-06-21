import { format, isSameMonth, isSameDay, isToday, parseISO } from 'date-fns'
import { monthGrid, dayInStay } from '../lib/calendar'
import { toISODate } from '../lib/format'

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

// Day-state → warm colour classes.
const STATE_STYLES = {
  free: 'bg-transparent hover:bg-cream-200 dark:hover:bg-night-200 text-brown-700 dark:text-cream-200',
  paid: 'bg-sage-soft text-sage-deep dark:bg-sage-deep/40 dark:text-sage-soft',
  partial: 'bg-amber-soft text-amber-700 dark:bg-amber/25 dark:text-amber-soft',
  unpaid: 'bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300',
  blocked: 'bg-brown-50 text-brown-400 dark:bg-night-200 dark:text-brown-100',
}

function dayInBlock(day, block) {
  const t = day.getTime()
  const s = parseISO(block.start).getTime()
  const e = parseISO(block.end).getTime()
  return t >= s && t <= e
}

/**
 * Month calendar for one property. Calls onSelectDay(isoDate) for a free day
 * and onSelectReservation(res) when a booked day is clicked.
 */
export default function CalendarMonth({
  monthDate,
  reservations,
  blockedDates,
  onSelectDay,
  onSelectReservation,
}) {
  const weeks = monthGrid(monthDate)
  const active = reservations.filter((r) => r.status !== 'cancelled')

  const resolve = (day) => {
    const res = active.find((r) => dayInStay(day, r.checkIn, r.checkOut))
    if (res) return { state: res.paymentStatus, res }
    const block = blockedDates.find((b) => dayInBlock(day, b))
    if (block) return { state: 'blocked', block }
    return { state: 'free' }
  }

  return (
    <div>
      <div className="grid grid-cols-7 mb-1">
        {WEEKDAYS.map((d) => (
          <div key={d} className="text-center text-xs font-bold text-brown-400 dark:text-brown-100 py-1">
            {d}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {weeks.flat().map((day) => {
          const inMonth = isSameMonth(day, monthDate)
          const { state, res, block } = resolve(day)
          const today = isToday(day)
          const clickable = inMonth
          const isBooking = state !== 'free' && state !== 'blocked'

          return (
            <button
              key={day.toISOString()}
              disabled={!clickable}
              onClick={() => {
                if (!inMonth) return
                if (res) onSelectReservation?.(res)
                else if (!block) onSelectDay?.(toISODate(day))
              }}
              title={
                res
                  ? `${res.guestName} · ${res.paymentStatus}`
                  : block
                  ? block.reason || 'Blocked'
                  : 'Free — click to book'
              }
              className={`relative aspect-square rounded-xl flex flex-col items-center justify-center text-sm font-semibold transition-colors
                ${inMonth ? STATE_STYLES[state] : 'text-brown-200 dark:text-night-100 cursor-default'}
                ${today && inMonth ? 'ring-2 ring-clay-400 ring-inset' : ''}
                ${!clickable ? 'pointer-events-none opacity-50' : ''}`}
            >
              <span>{format(day, 'd')}</span>
              {isBooking && inMonth && (
                <span className="mt-0.5 h-1.5 w-1.5 rounded-full bg-current opacity-70" />
              )}
              {block && inMonth && (
                <span className="mt-0.5 text-[8px] leading-none uppercase tracking-wide opacity-70">
                  {isSameDay(day, parseISO(block.start)) ? 'block' : ''}
                </span>
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}

export function CalendarLegend() {
  const items = [
    ['Free', 'bg-cream-200 dark:bg-night-200'],
    ['Paid', 'bg-sage-soft'],
    ['Partial', 'bg-amber-soft'],
    ['Unpaid', 'bg-rose-100'],
    ['Blocked', 'bg-brown-50 dark:bg-night-200'],
  ]
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
      {items.map(([label, cls]) => (
        <span key={label} className="inline-flex items-center gap-1.5 text-xs font-semibold text-brown-500 dark:text-brown-100">
          <span className={`h-3.5 w-3.5 rounded-md ${cls} border border-cream-300 dark:border-night-100`} />
          {label}
        </span>
      ))}
    </div>
  )
}
