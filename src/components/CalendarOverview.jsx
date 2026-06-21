import { eachDayOfInterval, startOfMonth, endOfMonth, format, isToday, isWeekend, parseISO } from 'date-fns'
import { dayInStay } from '../lib/calendar'

const STATE_STYLES = {
  free: '',
  paid: 'bg-sage',
  partial: 'bg-amber',
  unpaid: 'bg-rose-400',
  blocked: 'bg-brown-100 dark:bg-night-100',
}

function dayInBlock(day, block) {
  const t = day.getTime()
  return t >= parseISO(block.start).getTime() && t <= parseISO(block.end).getTime()
}

/**
 * Compact timeline grid: one row per property, one cell per day of the month.
 * Great for spotting availability across all houses at a glance.
 */
export default function CalendarOverview({ monthDate, properties, reservations, blockedDates, onSelectDay, onSelectReservation }) {
  const days = eachDayOfInterval({ start: startOfMonth(monthDate), end: endOfMonth(monthDate) })
  const active = reservations.filter((r) => r.status !== 'cancelled')

  const resolve = (propId, day) => {
    const res = active.find((r) => r.propertyId === propId && dayInStay(day, r.checkIn, r.checkOut))
    if (res) return { state: res.paymentStatus, res }
    const block = blockedDates.find((b) => b.propertyId === propId && dayInBlock(day, b))
    if (block) return { state: 'blocked', block }
    return { state: 'free' }
  }

  return (
    <div className="overflow-x-auto -mx-1 px-1">
      <div className="min-w-[680px]">
        {/* Header row: day numbers */}
        <div className="flex items-end gap-1 mb-1.5 pl-36">
          {days.map((d) => (
            <div
              key={d.toISOString()}
              className={`flex-1 text-center text-[10px] font-bold ${
                isToday(d) ? 'text-clay-600' : isWeekend(d) ? 'text-clay-400' : 'text-brown-300 dark:text-brown-100'
              }`}
            >
              {format(d, 'd')}
            </div>
          ))}
        </div>

        {properties.map((p) => (
          <div key={p.id} className="flex items-center gap-1 mb-1">
            <div className="w-36 shrink-0 pr-2 flex items-center gap-2 min-w-0">
              <span className="h-2.5 w-2.5 rounded-full shrink-0" style={{ backgroundColor: p.colorTag }} />
              <span className="text-sm font-semibold text-brown-700 dark:text-cream-200 truncate">{p.name}</span>
            </div>
            {days.map((d) => {
              const { state, res, block } = resolve(p.id, d)
              const isBooking = state !== 'free' && state !== 'blocked'
              return (
                <button
                  key={d.toISOString()}
                  onClick={() => {
                    if (res) onSelectReservation?.(res)
                    else if (state === 'free') onSelectDay?.(format(d, 'yyyy-MM-dd'), p.id)
                  }}
                  title={
                    res ? `${p.name}: ${res.guestName}` : block ? `${p.name}: ${block.reason || 'Blocked'}` : `${p.name}: free`
                  }
                  className={`flex-1 h-7 rounded-md transition-transform hover:scale-110 ${
                    state === 'free'
                      ? `${isToday(d) ? 'ring-1 ring-clay-400 ring-inset' : ''} bg-cream-200/70 dark:bg-night-400 hover:bg-cream-300`
                      : STATE_STYLES[state]
                  } ${isBooking ? 'shadow-sm' : ''}`}
                  style={isBooking ? { backgroundColor: undefined } : undefined}
                />
              )
            })}
          </div>
        ))}
      </div>
    </div>
  )
}
