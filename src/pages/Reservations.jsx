import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { BookOpen, Plus, Search, Filter, FileDown, X, Printer } from 'lucide-react'
import { useData } from '../context/DataContext'
import { useModals } from '../context/ModalContext'
import { Button, EmptyState, Select, Input } from '../components/ui'
import ReservationRow from '../components/ReservationRow'
import { reservationsToCsv, downloadFile, timestampForFilename } from '../lib/csv'
import { useToast } from '../components/ui/Toast'
import { isWithinInterval, parseISO, isValid } from 'date-fns'

const STATUS_OPTIONS = ['all', 'pending', 'confirmed', 'checked-in', 'checked-out', 'cancelled']
const PAYMENT_OPTIONS = ['all', 'paid', 'partial', 'unpaid']

export default function Reservations() {
  const { reservations, properties, getProperty } = useData()
  const { openReservation } = useModals()
  const toast = useToast()

  const [search, setSearch] = useState('')
  const [propertyId, setPropertyId] = useState('all')
  const [status, setStatus] = useState('all')
  const [payment, setPayment] = useState('all')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [showFilters, setShowFilters] = useState(false)

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return reservations
      .filter((r) => {
        if (propertyId !== 'all' && r.propertyId !== propertyId) return false
        if (status !== 'all' && r.status !== status) return false
        if (payment !== 'all' && r.paymentStatus !== payment) return false
        if (from || to) {
          const ci = parseISO(r.checkIn)
          if (isValid(ci)) {
            if (from && r.checkOut < from) return false
            if (to && r.checkIn > to) return false
          }
        }
        if (q) {
          const hay = `${r.guestName} ${r.guestPhone} ${r.guestEmail} ${getProperty(r.propertyId)?.name || ''}`.toLowerCase()
          if (!hay.includes(q)) return false
        }
        return true
      })
      .sort((a, b) => (a.checkIn < b.checkIn ? 1 : -1))
  }, [reservations, search, propertyId, status, payment, from, to, getProperty])

  const activeFilters = (propertyId !== 'all') + (status !== 'all') + (payment !== 'all') + (!!from || !!to)

  const clearFilters = () => {
    setPropertyId('all'); setStatus('all'); setPayment('all'); setFrom(''); setTo('')
  }

  const exportCsv = () => {
    if (!filtered.length) return toast.info('Nothing to export with these filters.')
    const csv = reservationsToCsv(filtered, properties)
    downloadFile(`cozy-stays-reservations-${timestampForFilename()}.csv`, csv, 'text/csv')
    toast.success(`Exported ${filtered.length} reservations to CSV.`)
  }

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-brown-300" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search guests, phone, email…"
            className="pl-10"
          />
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={() => setShowFilters((s) => !s)} className="relative">
            <Filter className="h-4 w-4" /> Filters
            {activeFilters > 0 && (
              <span className="absolute -top-1.5 -right-1.5 grid place-items-center h-5 w-5 rounded-full bg-clay-500 text-cream-50 text-[11px] font-bold">
                {activeFilters}
              </span>
            )}
          </Button>
          <Button variant="secondary" onClick={exportCsv}>
            <FileDown className="h-4 w-4" /> <span className="hidden sm:inline">CSV</span>
          </Button>
          <Button onClick={() => openReservation({})}>
            <Plus className="h-4 w-4" /> <span className="hidden sm:inline">New</span>
          </Button>
        </div>
      </div>

      {/* Filters panel */}
      {showFilters && (
        <div className="card p-4 sm:p-5 animate-scale-in">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="label">Property</label>
              <Select value={propertyId} onChange={(e) => setPropertyId(e.target.value)}>
                <option value="all">All properties</option>
                {properties.map((p) => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </Select>
            </div>
            <div>
              <label className="label">Booking status</label>
              <Select value={status} onChange={(e) => setStatus(e.target.value)}>
                {STATUS_OPTIONS.map((s) => (
                  <option key={s} value={s} className="capitalize">{s === 'all' ? 'All statuses' : s}</option>
                ))}
              </Select>
            </div>
            <div>
              <label className="label">Payment</label>
              <Select value={payment} onChange={(e) => setPayment(e.target.value)}>
                {PAYMENT_OPTIONS.map((s) => (
                  <option key={s} value={s} className="capitalize">{s === 'all' ? 'All payments' : s}</option>
                ))}
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="label">From</label>
                <Input type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
              </div>
              <div>
                <label className="label">To</label>
                <Input type="date" value={to} onChange={(e) => setTo(e.target.value)} />
              </div>
            </div>
          </div>
          {activeFilters > 0 && (
            <button onClick={clearFilters} className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-clay-600 hover:text-clay-700">
              <X className="h-4 w-4" /> Clear filters
            </button>
          )}
        </div>
      )}

      {/* Results */}
      <div className="card">
        <div className="flex items-center justify-between px-4 sm:px-5 py-3 border-b border-cream-200 dark:border-night-200">
          <p className="text-sm font-semibold text-brown-500 dark:text-brown-100">
            {filtered.length} {filtered.length === 1 ? 'reservation' : 'reservations'}
          </p>
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            icon={BookOpen}
            title={reservations.length === 0 ? 'No bookings yet' : 'No matches'}
            message={
              reservations.length === 0
                ? 'Create your first booking to see it here.'
                : 'Try adjusting your search or filters.'
            }
            action={
              reservations.length === 0 && (
                <Button onClick={() => openReservation({})}>
                  <Plus className="h-4 w-4" /> New booking
                </Button>
              )
            }
          />
        ) : (
          <div className="divide-y divide-cream-200/70 dark:divide-night-200/70 p-2">
            {filtered.map((r) => {
              const prop = getProperty(r.propertyId)
              return (
                <div key={r.id} className="flex items-center gap-1">
                  <div className="flex-1 min-w-0">
                    <ReservationRow
                      reservation={r}
                      propertyName={prop?.name}
                      propertyColor={prop?.colorTag}
                      onClick={() => openReservation({ id: r.id })}
                    />
                  </div>
                  <Link
                    to={`/invoice/${r.id}`}
                    className="hidden sm:grid place-items-center h-9 w-9 rounded-lg text-brown-400 hover:bg-cream-200 hover:text-clay-600 dark:hover:bg-night-200 transition-colors shrink-0 mr-2"
                    title="Print invoice"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <Printer className="h-4 w-4" />
                  </Link>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
