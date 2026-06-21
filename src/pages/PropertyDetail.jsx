import { useState, useMemo } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import {
  ArrowLeft, MapPin, BedDouble, Bath, Users, Moon, Pencil, Trash2,
  Archive, ArchiveRestore, Wallet, AlertCircle, CalendarDays, Plus, BookOpen,
} from 'lucide-react'
import { format, addMonths, subMonths } from 'date-fns'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useData } from '../context/DataContext'
import { useModals } from '../context/ModalContext'
import { useToast } from '../components/ui/Toast'
import { Card, Button, EmptyState, ConfirmDialog, Badge } from '../components/ui'
import { PropertyCover } from '../components/PropertyCard'
import { AmenityList } from '../components/AmenityList'
import ReservationRow from '../components/ReservationRow'
import CalendarMonth, { CalendarLegend } from '../components/CalendarMonth'
import StatCard from '../components/StatCard'
import { formatCurrency } from '../lib/format'

export default function PropertyDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { getProperty, reservationsForProperty, blockedDates, setPropertyStatus, removeProperty } = useData()
  const { openProperty, openReservation, openBlock } = useModals()
  const toast = useToast()
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [monthDate, setMonthDate] = useState(() => new Date())

  const property = getProperty(id)
  const reservations = useMemo(() => reservationsForProperty(id), [reservationsForProperty, id])
  const propBlocks = useMemo(() => blockedDates.filter((b) => b.propertyId === id), [blockedDates, id])

  const stats = useMemo(() => {
    const active = reservations.filter((r) => r.status !== 'cancelled')
    return {
      collected: active.reduce((s, r) => s + (Number(r.amountPaid) || 0), 0),
      outstanding: active.reduce((s, r) => s + (Number(r.balanceDue) || 0), 0),
      nights: active.reduce((s, r) => s + (Number(r.nights) || 0), 0),
      bookings: active.length,
    }
  }, [reservations])

  if (!property) {
    return (
      <Card>
        <EmptyState
          icon={BookOpen}
          title="Property not found"
          message="It may have been deleted."
          action={<Button as={Link} to="/properties">Back to properties</Button>}
        />
      </Card>
    )
  }

  const history = [...reservations].sort((a, b) => (a.checkIn < b.checkIn ? 1 : -1))

  const doDelete = () => {
    removeProperty(property.id)
    toast.success('Property deleted.')
    navigate('/properties')
  }

  const toggleArchive = () => {
    const next = property.status === 'archived' ? 'active' : 'archived'
    setPropertyStatus(property.id, next)
    toast.success(next === 'archived' ? 'Property archived.' : 'Property restored.')
  }

  return (
    <div className="space-y-6">
      <Link to="/properties" className="inline-flex items-center gap-1.5 text-sm font-semibold text-brown-500 hover:text-clay-600 dark:text-brown-100">
        <ArrowLeft className="h-4 w-4" /> All properties
      </Link>

      {/* Hero */}
      <Card className="overflow-hidden">
        <PropertyCover src={property.coverPhoto} color={property.colorTag} alt={property.name} className="h-48 sm:h-64 w-full" />
        <div className="p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="min-w-0">
              <div className="flex items-center gap-2.5">
                <span className="h-3.5 w-3.5 rounded-full shrink-0" style={{ backgroundColor: property.colorTag }} />
                <h1 className="font-serif text-2xl sm:text-3xl font-bold text-brown-900 dark:text-cream-100">{property.name}</h1>
                {property.status === 'archived' && <Badge>Archived</Badge>}
              </div>
              <p className="mt-1.5 flex items-center gap-1.5 text-brown-500 dark:text-brown-100">
                <MapPin className="h-4 w-4" /> {property.address || property.location}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button variant="secondary" size="sm" onClick={() => openProperty({ id: property.id })}>
                <Pencil className="h-4 w-4" /> Edit
              </Button>
              <Button variant="secondary" size="sm" onClick={toggleArchive}>
                {property.status === 'archived' ? <ArchiveRestore className="h-4 w-4" /> : <Archive className="h-4 w-4" />}
                {property.status === 'archived' ? 'Restore' : 'Archive'}
              </Button>
              <Button variant="danger" size="sm" onClick={() => setConfirmDelete(true)}>
                <Trash2 className="h-4 w-4" /> Delete
              </Button>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 text-brown-600 dark:text-cream-200">
            <span className="inline-flex items-center gap-2 font-bold text-clay-600 dark:text-clay-300 text-lg">
              {formatCurrency(property.pricePerNight)}<span className="text-sm font-medium text-brown-400">/night</span>
            </span>
            <span className="inline-flex items-center gap-1.5"><BedDouble className="h-4 w-4" /> {property.bedrooms} bed</span>
            <span className="inline-flex items-center gap-1.5"><Moon className="h-4 w-4" /> {property.beds} beds</span>
            <span className="inline-flex items-center gap-1.5"><Bath className="h-4 w-4" /> {property.bathrooms} bath</span>
            <span className="inline-flex items-center gap-1.5"><Users className="h-4 w-4" /> sleeps {property.maxGuests}</span>
          </div>

          {property.description && (
            <p className="mt-4 text-brown-600 dark:text-cream-200 leading-relaxed">{property.description}</p>
          )}

          <div className="mt-5">
            <AmenityList amenities={property.amenities} />
          </div>
        </div>
      </Card>

      {/* Stats */}
      <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
        <StatCard icon={Wallet} tone="sage" label="Earned" value={formatCurrency(stats.collected)} />
        <StatCard icon={AlertCircle} tone="clay" label="Outstanding" value={formatCurrency(stats.outstanding)} />
        <StatCard icon={BookOpen} tone="amber" label="Bookings" value={stats.bookings} />
        <StatCard icon={Moon} tone="brown" label="Nights booked" value={stats.nights} />
      </div>

      {/* Calendar + history */}
      <div className="grid gap-5 lg:grid-cols-2">
        <Card className="p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="flex items-center gap-2 text-lg font-bold text-brown-900 dark:text-cream-100">
              <CalendarDays className="h-5 w-5 text-clay-500" /> Availability
            </h2>
            <div className="flex items-center gap-1">
              <button onClick={() => setMonthDate((d) => subMonths(d, 1))} className="grid place-items-center h-8 w-8 rounded-lg hover:bg-cream-200 dark:hover:bg-night-200" aria-label="Previous month">
                <ChevronLeft className="h-4 w-4" />
              </button>
              <span className="text-sm font-bold w-28 text-center text-brown-700 dark:text-cream-200">{format(monthDate, 'MMM yyyy')}</span>
              <button onClick={() => setMonthDate((d) => addMonths(d, 1))} className="grid place-items-center h-8 w-8 rounded-lg hover:bg-cream-200 dark:hover:bg-night-200" aria-label="Next month">
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
          <CalendarMonth
            monthDate={monthDate}
            reservations={reservations}
            blockedDates={propBlocks}
            onSelectDay={(iso) => openReservation({ prefill: { propertyId: property.id, checkIn: iso } })}
            onSelectReservation={(res) => openReservation({ id: res.id })}
          />
          <div className="mt-4 pt-3 border-t border-cream-200 dark:border-night-200 flex items-center justify-between gap-3">
            <CalendarLegend />
            <Button variant="ghost" size="sm" onClick={() => openBlock({ prefill: { propertyId: property.id } })}>
              Block dates
            </Button>
          </div>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="flex items-center gap-2 text-lg font-bold text-brown-900 dark:text-cream-100">
              <BookOpen className="h-5 w-5 text-clay-500" /> Booking history
            </h2>
            <Button size="sm" onClick={() => openReservation({ prefill: { propertyId: property.id } })}>
              <Plus className="h-4 w-4" /> New
            </Button>
          </div>
          {history.length === 0 ? (
            <EmptyState icon={BookOpen} title="No bookings yet" message="This property hasn't been booked." className="py-8" />
          ) : (
            <div className="divide-y divide-cream-200/70 dark:divide-night-200/70 -mx-2 max-h-[30rem] overflow-y-auto">
              {history.map((r) => (
                <ReservationRow
                  key={r.id}
                  reservation={r}
                  showProperty={false}
                  propertyColor={property.colorTag}
                  onClick={() => openReservation({ id: r.id })}
                />
              ))}
            </div>
          )}
        </Card>
      </div>

      <ConfirmDialog
        open={confirmDelete}
        onCancel={() => setConfirmDelete(false)}
        onConfirm={doDelete}
        title="Delete this property?"
        message={`"${property.name}" and its ${reservations.length} booking(s) and blocked dates will be permanently removed. Consider archiving instead to keep the history.`}
        confirmLabel="Delete permanently"
      />
    </div>
  )
}
