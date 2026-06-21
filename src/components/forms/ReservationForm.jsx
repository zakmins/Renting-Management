import { useState, useMemo, useEffect } from 'react'
import { CalendarCheck, AlertTriangle } from 'lucide-react'
import { Modal, Field, Input, Textarea, Select, Button, PaymentBadge } from '../ui'
import { BOOKING_SOURCES, RESERVATION_STATUSES } from '../../lib/db'
import { useData } from '../../context/DataContext'
import { useToast } from '../ui/Toast'
import { nightsBetween } from '../../lib/calendar'
import { formatCurrency, pluralizeNights, toISODate } from '../../lib/format'

const STATUS_LABELS = {
  pending: 'Pending',
  confirmed: 'Confirmed',
  'checked-in': 'Checked in',
  'checked-out': 'Checked out',
  cancelled: 'Cancelled',
}

function blankForm(prefill = {}) {
  return {
    propertyId: '',
    guestName: '',
    guestPhone: '',
    guestEmail: '',
    numGuests: 2,
    checkIn: '',
    checkOut: '',
    totalAmount: '',
    amountPaid: '',
    deposit: '',
    source: 'Direct',
    status: 'confirmed',
    notes: '',
    ...prefill,
  }
}

export default function ReservationForm({ open, onClose, reservationId, prefill }) {
  const { properties, getReservation, getProperty, addReservation, updateReservation, checkAvailability } = useData()
  const toast = useToast()
  const existing = reservationId ? getReservation(reservationId) : null

  const [form, setForm] = useState(() =>
    existing ? blankForm(existing) : blankForm(prefill)
  )
  const [errors, setErrors] = useState({})
  // Track whether the owner manually edited the total, so auto-suggest stops
  // overriding their figure.
  const [totalTouched, setTotalTouched] = useState(!!existing)

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }))

  const property = getProperty(form.propertyId)
  const nights = nightsBetween(form.checkIn, form.checkOut)
  const suggestedTotal = property && nights > 0 ? property.pricePerNight * nights : 0

  // Auto-fill the suggested total until the owner edits it themselves.
  useEffect(() => {
    if (!totalTouched && suggestedTotal > 0) {
      setForm((f) => ({ ...f, totalAmount: suggestedTotal }))
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [suggestedTotal, totalTouched])

  const balanceDue = Math.max(0, (Number(form.totalAmount) || 0) - (Number(form.amountPaid) || 0))
  const paymentStatus = useMemo(() => {
    const total = Number(form.totalAmount) || 0
    const paid = Number(form.amountPaid) || 0
    if (total <= 0) return paid > 0 ? 'paid' : 'unpaid'
    if (paid <= 0) return 'unpaid'
    if (paid >= total) return 'paid'
    return 'partial'
  }, [form.totalAmount, form.amountPaid])

  // Live availability check (skips cancelled bookings).
  const availability = useMemo(() => {
    if (!form.propertyId || !form.checkIn || !form.checkOut || nights <= 0) return null
    if (form.status === 'cancelled') return { available: true }
    return checkAvailability(form.propertyId, form.checkIn, form.checkOut, {
      ignoreReservationId: existing?.id || null,
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [form.propertyId, form.checkIn, form.checkOut, form.status, nights])

  const validate = () => {
    const e = {}
    if (!form.propertyId) e.propertyId = 'Choose a property.'
    if (!form.guestName.trim()) e.guestName = "Guest's name is required."
    if (!form.guestPhone.trim()) e.guestPhone = 'A contact phone is required.'
    else if (!/^[+()\d\s-]{6,20}$/.test(form.guestPhone.trim()))
      e.guestPhone = 'That phone number looks off.'
    if (form.guestEmail.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.guestEmail.trim()))
      e.guestEmail = 'That email looks off.'
    if (!form.checkIn) e.checkIn = 'Pick a check-in date.'
    if (!form.checkOut) e.checkOut = 'Pick a check-out date.'
    if (form.checkIn && form.checkOut && nights <= 0)
      e.checkOut = 'Check-out must be after check-in.'
    if (Number(form.numGuests) < 1) e.numGuests = 'At least 1 guest.'
    if (property && Number(form.numGuests) > property.maxGuests)
      e.numGuests = `This property sleeps up to ${property.maxGuests}.`
    if (availability && !availability.available && form.status !== 'cancelled')
      e.dates = availability.conflict?.label
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const submit = (e) => {
    e.preventDefault()
    if (!validate()) return
    const payload = {
      ...form,
      numGuests: Number(form.numGuests) || 1,
      totalAmount: Number(form.totalAmount) || 0,
      amountPaid: Number(form.amountPaid) || 0,
      deposit: Number(form.deposit) || 0,
    }
    try {
      if (existing) {
        updateReservation(existing.id, payload)
        toast.success('Booking updated.')
      } else {
        addReservation(payload)
        toast.success('Booking created.')
      }
      onClose()
    } catch (err) {
      // Double-booking guard from db.js surfaces here.
      toast.error(err.message)
      setErrors((prev) => ({ ...prev, dates: err.message }))
    }
  }

  const activeProps = properties.filter((p) => p.status === 'active' || p.id === form.propertyId)

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="lg"
      title={existing ? 'Edit booking' : 'New booking'}
      subtitle={existing ? existing.guestName : 'Add a reservation'}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="reservation-form">
            {existing ? 'Save changes' : 'Create booking'}
          </Button>
        </>
      }
    >
      <form id="reservation-form" onSubmit={submit} className="space-y-5">
        <Field label="Property" error={errors.propertyId} required>
          <Select
            value={form.propertyId}
            onChange={(e) => {
              set('propertyId', e.target.value)
              setTotalTouched(false)
            }}
            invalid={!!errors.propertyId}
          >
            <option value="">Select a property…</option>
            {activeProps.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} — {formatCurrency(p.pricePerNight)}/night
              </option>
            ))}
          </Select>
        </Field>

        {/* Guest */}
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="Guest name" error={errors.guestName} required>
            <Input
              value={form.guestName}
              onChange={(e) => set('guestName', e.target.value)}
              placeholder="Full name"
              invalid={!!errors.guestName}
            />
          </Field>
          <Field label="Phone" error={errors.guestPhone} required>
            <Input
              value={form.guestPhone}
              onChange={(e) => set('guestPhone', e.target.value)}
              placeholder="+213 …"
              invalid={!!errors.guestPhone}
            />
          </Field>
          <Field label="Email" hint="Optional" error={errors.guestEmail}>
            <Input
              type="email"
              value={form.guestEmail}
              onChange={(e) => set('guestEmail', e.target.value)}
              placeholder="guest@email.com"
              invalid={!!errors.guestEmail}
            />
          </Field>
          <Field label="Number of guests" error={errors.numGuests} required>
            <Input
              type="number"
              min={1}
              value={form.numGuests}
              onChange={(e) => set('numGuests', e.target.value)}
              invalid={!!errors.numGuests}
            />
          </Field>
        </div>

        {/* Dates */}
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="Check-in" error={errors.checkIn} required>
            <Input
              type="date"
              value={form.checkIn}
              onChange={(e) => set('checkIn', e.target.value)}
              invalid={!!errors.checkIn}
            />
          </Field>
          <Field label="Check-out" error={errors.checkOut} required>
            <Input
              type="date"
              value={form.checkOut}
              min={form.checkIn || undefined}
              onChange={(e) => set('checkOut', e.target.value)}
              invalid={!!errors.checkOut}
            />
          </Field>
        </div>

        {/* Availability / nights summary */}
        {nights > 0 && (
          <div
            className={`flex items-start gap-3 rounded-xl px-4 py-3 text-sm font-semibold ${
              availability && !availability.available
                ? 'bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300'
                : 'bg-sage-soft text-sage-deep dark:bg-sage-deep/25 dark:text-sage-soft'
            }`}
          >
            {availability && !availability.available ? (
              <>
                <AlertTriangle className="h-5 w-5 shrink-0" />
                <span>Those dates clash with {availability.conflict?.label}. Pick another range.</span>
              </>
            ) : (
              <>
                <CalendarCheck className="h-5 w-5 shrink-0" />
                <span>
                  {pluralizeNights(nights)} available
                  {suggestedTotal > 0 && ` · suggested ${formatCurrency(suggestedTotal)}`}
                </span>
              </>
            )}
          </div>
        )}

        {/* Money */}
        <div className="grid sm:grid-cols-3 gap-4">
          <Field label="Total amount (DA)" hint={suggestedTotal > 0 ? `Suggested ${formatCurrency(suggestedTotal)}` : undefined}>
            <Input
              type="number"
              min={0}
              value={form.totalAmount}
              onChange={(e) => {
                set('totalAmount', e.target.value)
                setTotalTouched(true)
              }}
              placeholder="0"
            />
          </Field>
          <Field label="Amount paid (DA)">
            <Input
              type="number"
              min={0}
              value={form.amountPaid}
              onChange={(e) => set('amountPaid', e.target.value)}
              placeholder="0"
            />
          </Field>
          <Field label="Deposit (DA)" hint="Optional">
            <Input
              type="number"
              min={0}
              value={form.deposit}
              onChange={(e) => set('deposit', e.target.value)}
              placeholder="0"
            />
          </Field>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-cream-100 dark:bg-night-400 px-4 py-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-brown-600 dark:text-cream-200">
            Balance due
            <span className="text-base font-bold text-brown-900 dark:text-cream-100">
              {formatCurrency(balanceDue)}
            </span>
          </div>
          <PaymentBadge status={paymentStatus} />
        </div>

        {/* Source / status */}
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="Booking source">
            <Select value={form.source} onChange={(e) => set('source', e.target.value)}>
              {BOOKING_SOURCES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Status">
            <Select value={form.status} onChange={(e) => set('status', e.target.value)}>
              {RESERVATION_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {STATUS_LABELS[s]}
                </option>
              ))}
            </Select>
          </Field>
        </div>

        {errors.dates && (
          <p className="text-sm font-semibold text-rose-600 dark:text-rose-400">{errors.dates}</p>
        )}

        <Field label="Notes" hint="Anything to remember about this stay">
          <Textarea
            value={form.notes}
            onChange={(e) => set('notes', e.target.value)}
            placeholder="Late arrival, special requests…"
            rows={3}
          />
        </Field>
      </form>
    </Modal>
  )
}
