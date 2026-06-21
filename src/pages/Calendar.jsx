import { useState, useMemo } from 'react'
import { addMonths, subMonths, format } from 'date-fns'
import { ChevronLeft, ChevronRight, CalendarDays, Ban, LayoutGrid, Square } from 'lucide-react'
import { useData } from '../context/DataContext'
import { useModals } from '../context/ModalContext'
import { useLocalStorage } from '../hooks/useLocalStorage'
import { Card, Button, EmptyState, Select } from '../components/ui'
import CalendarMonth, { CalendarLegend } from '../components/CalendarMonth'
import CalendarOverview from '../components/CalendarOverview'

export default function Calendar() {
  const { properties, reservations, blockedDates } = useData()
  const { openReservation, openBlock } = useModals()
  const [monthDate, setMonthDate] = useState(() => new Date())
  const [view, setView] = useLocalStorage('calendar:view', 'single') // single | overview
  const activeProps = properties.filter((p) => p.status === 'active')
  const [selectedId, setSelectedId] = useLocalStorage('calendar:property', '')

  const currentId = activeProps.some((p) => p.id === selectedId) ? selectedId : activeProps[0]?.id
  const property = activeProps.find((p) => p.id === currentId)

  const propReservations = useMemo(
    () => reservations.filter((r) => r.propertyId === currentId),
    [reservations, currentId]
  )
  const propBlocks = useMemo(
    () => blockedDates.filter((b) => b.propertyId === currentId),
    [blockedDates, currentId]
  )

  if (activeProps.length === 0) {
    return (
      <Card>
        <EmptyState
          icon={CalendarDays}
          title="No active properties"
          message="Add or activate a property to see its calendar and availability."
        />
      </Card>
    )
  }

  const goToday = () => setMonthDate(new Date())

  return (
    <div className="space-y-5">
      {/* Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setMonthDate((d) => subMonths(d, 1))}
            className="grid place-items-center h-10 w-10 rounded-xl bg-cream-200 dark:bg-night-300 text-brown-600 dark:text-cream-200 hover:bg-cream-300 dark:hover:bg-night-200 transition-colors"
            aria-label="Previous month"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <h2 className="font-serif text-xl font-bold text-brown-900 dark:text-cream-100 w-40 text-center">
            {format(monthDate, 'MMMM yyyy')}
          </h2>
          <button
            onClick={() => setMonthDate((d) => addMonths(d, 1))}
            className="grid place-items-center h-10 w-10 rounded-xl bg-cream-200 dark:bg-night-300 text-brown-600 dark:text-cream-200 hover:bg-cream-300 dark:hover:bg-night-200 transition-colors"
            aria-label="Next month"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
          <Button variant="ghost" size="sm" onClick={goToday}>
            Today
          </Button>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <div className="inline-flex rounded-xl bg-cream-200 dark:bg-night-300 p-1">
            <button
              onClick={() => setView('single')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-semibold rounded-lg transition-colors ${
                view === 'single' ? 'bg-card dark:bg-night-100 shadow-cozy-sm text-brown-900 dark:text-cream-100' : 'text-brown-500 dark:text-brown-100'
              }`}
            >
              <Square className="h-4 w-4" /> One house
            </button>
            <button
              onClick={() => setView('overview')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-semibold rounded-lg transition-colors ${
                view === 'overview' ? 'bg-card dark:bg-night-100 shadow-cozy-sm text-brown-900 dark:text-cream-100' : 'text-brown-500 dark:text-brown-100'
              }`}
            >
              <LayoutGrid className="h-4 w-4" /> All houses
            </button>
          </div>
          {view === 'single' && (
            <Select value={currentId} onChange={(e) => setSelectedId(e.target.value)} className="w-auto min-w-[12rem]">
              {activeProps.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </Select>
          )}
          <Button variant="secondary" onClick={() => openBlock({ prefill: { propertyId: currentId } })}>
            <Ban className="h-4 w-4" /> Block
          </Button>
        </div>
      </div>

      <Card className="p-4 sm:p-6">
        {view === 'single' ? (
          <>
            <div className="flex items-center gap-2 mb-4">
              <span className="h-3 w-3 rounded-full" style={{ backgroundColor: property?.colorTag }} />
              <h3 className="font-serif text-lg font-bold text-brown-900 dark:text-cream-100">{property?.name}</h3>
            </div>
            <CalendarMonth
              monthDate={monthDate}
              reservations={propReservations}
              blockedDates={propBlocks}
              onSelectDay={(iso) => openReservation({ prefill: { propertyId: currentId, checkIn: iso } })}
              onSelectReservation={(res) => openReservation({ id: res.id })}
            />
          </>
        ) : (
          <CalendarOverview
            monthDate={monthDate}
            properties={activeProps}
            reservations={reservations}
            blockedDates={blockedDates}
            onSelectDay={(iso, propId) => openReservation({ prefill: { propertyId: propId, checkIn: iso } })}
            onSelectReservation={(res) => openReservation({ id: res.id })}
          />
        )}

        <div className="mt-5 pt-4 border-t border-cream-200 dark:border-night-200">
          <CalendarLegend />
          <p className="mt-2 text-xs text-brown-400 dark:text-brown-100">
            Tip: click a free day to start a booking, or a coloured day to open it.
          </p>
        </div>
      </Card>
    </div>
  )
}
