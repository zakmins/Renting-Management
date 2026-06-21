import { useParams, Link, useNavigate } from 'react-router-dom'
import { Printer, ArrowLeft, Home, Phone, Mail, MapPin } from 'lucide-react'
import { useData } from '../context/DataContext'
import { formatCurrency, formatDate, pluralizeNights, pluralizeGuests } from '../lib/format'
import { PaymentBadge } from '../components/ui'

export default function Invoice() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { getReservation, getProperty, settings } = useData()
  const r = getReservation(id)
  const property = r ? getProperty(r.propertyId) : null

  if (!r) {
    return (
      <div className="min-h-screen grid place-items-center bg-cream-100 p-6 text-center">
        <div>
          <p className="text-brown-700 font-semibold">This booking could not be found.</p>
          <Link to="/reservations" className="mt-3 inline-block text-clay-600 font-semibold">← Back to reservations</Link>
        </div>
      </div>
    )
  }

  const lineTotal = (Number(property?.pricePerNight) || 0) * r.nights

  return (
    <div className="min-h-screen bg-cream-100 dark:bg-night-500 py-6 px-4 print:bg-white print:p-0">
      {/* Toolbar (hidden when printing) */}
      <div className="no-print max-w-2xl mx-auto mb-4 flex items-center justify-between">
        <button onClick={() => navigate(-1)} className="inline-flex items-center gap-1.5 text-sm font-semibold text-brown-500 hover:text-clay-600 dark:text-brown-100">
          <ArrowLeft className="h-4 w-4" /> Back
        </button>
        <button onClick={() => window.print()} className="btn-primary btn-md">
          <Printer className="h-4 w-4" /> Print / Save PDF
        </button>
      </div>

      {/* Invoice sheet */}
      <div className="print-area max-w-2xl mx-auto bg-white dark:bg-night-300 print:dark:bg-white rounded-3xl shadow-cozy-lg print:shadow-none border border-cream-200 dark:border-night-200 print:border-0 overflow-hidden">
        {/* Header */}
        <div className="bg-clay-500 print:bg-clay-500 text-cream-50 p-7 sm:p-9">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="grid place-items-center h-12 w-12 rounded-2xl bg-cream-50/20">
                <Home className="h-6 w-6" />
              </div>
              <div>
                <p className="font-serif text-2xl font-bold leading-tight">{settings.businessName || 'Cozy Stays'}</p>
                {settings.ownerName && <p className="text-cream-50/80 text-sm">{settings.ownerName}</p>}
              </div>
            </div>
            <div className="text-right">
              <p className="font-serif text-xl font-bold">Booking Confirmation</p>
              <p className="text-cream-50/80 text-sm">#{r.id.replace('res_', '').toUpperCase()}</p>
            </div>
          </div>
        </div>

        <div className="p-7 sm:p-9 space-y-7">
          {/* Parties */}
          <div className="grid sm:grid-cols-2 gap-6">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-brown-400 mb-2">Guest</p>
              <p className="font-bold text-brown-900 dark:text-cream-100 print:text-black text-lg">{r.guestName}</p>
              {r.guestPhone && (
                <p className="flex items-center gap-1.5 text-sm text-brown-500 dark:text-brown-100 print:text-gray-700 mt-1">
                  <Phone className="h-3.5 w-3.5" /> {r.guestPhone}
                </p>
              )}
              {r.guestEmail && (
                <p className="flex items-center gap-1.5 text-sm text-brown-500 dark:text-brown-100 print:text-gray-700">
                  <Mail className="h-3.5 w-3.5" /> {r.guestEmail}
                </p>
              )}
            </div>
            <div className="sm:text-right">
              <p className="text-xs font-bold uppercase tracking-wider text-brown-400 mb-2">Property</p>
              <p className="font-bold text-brown-900 dark:text-cream-100 print:text-black text-lg">{property?.name || 'Property'}</p>
              {property && (
                <p className="flex sm:justify-end items-center gap-1.5 text-sm text-brown-500 dark:text-brown-100 print:text-gray-700 mt-1">
                  <MapPin className="h-3.5 w-3.5" /> {property.address || property.location}
                </p>
              )}
            </div>
          </div>

          {/* Stay details */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 rounded-2xl bg-cream-100 dark:bg-night-400 print:bg-cream-100 p-4">
            <Detail label="Check-in" value={formatDate(r.checkIn)} sub={settings.defaultCheckIn} />
            <Detail label="Check-out" value={formatDate(r.checkOut)} sub={settings.defaultCheckOut} />
            <Detail label="Duration" value={pluralizeNights(r.nights)} />
            <Detail label="Guests" value={pluralizeGuests(r.numGuests)} />
          </div>

          {/* Charges table */}
          <div>
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs font-bold uppercase tracking-wider text-brown-400 border-b border-cream-300 dark:border-night-200">
                  <th className="py-2">Description</th>
                  <th className="py-2 text-right">Nights</th>
                  <th className="py-2 text-right">Rate</th>
                  <th className="py-2 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="text-brown-700 dark:text-cream-200 print:text-black">
                <tr className="border-b border-cream-200 dark:border-night-200">
                  <td className="py-3 font-semibold">Accommodation — {property?.name}</td>
                  <td className="py-3 text-right">{r.nights}</td>
                  <td className="py-3 text-right">{formatCurrency(property?.pricePerNight || 0)}</td>
                  <td className="py-3 text-right">{formatCurrency(lineTotal)}</td>
                </tr>
                {lineTotal !== r.totalAmount && (
                  <tr className="border-b border-cream-200 dark:border-night-200">
                    <td className="py-3 font-semibold" colSpan={3}>Adjustment</td>
                    <td className="py-3 text-right">{formatCurrency(r.totalAmount - lineTotal)}</td>
                  </tr>
                )}
              </tbody>
            </table>

            {/* Totals */}
            <div className="mt-4 ml-auto sm:w-72 space-y-2">
              <Row label="Total" value={formatCurrency(r.totalAmount)} strong />
              {r.deposit > 0 && <Row label="Deposit" value={formatCurrency(r.deposit)} muted />}
              <Row label="Amount paid" value={formatCurrency(r.amountPaid)} muted />
              <div className="flex items-center justify-between border-t border-cream-300 dark:border-night-200 pt-2">
                <span className="font-bold text-brown-900 dark:text-cream-100 print:text-black">Balance due</span>
                <span className={`font-bold text-lg ${r.balanceDue > 0 ? 'text-rose-600' : 'text-sage-deep'}`}>
                  {formatCurrency(r.balanceDue)}
                </span>
              </div>
              <div className="flex justify-end pt-1">
                <PaymentBadge status={r.paymentStatus} />
              </div>
            </div>
          </div>

          {r.notes && (
            <div className="rounded-2xl bg-cream-100 dark:bg-night-400 print:bg-cream-100 p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-brown-400 mb-1">Notes</p>
              <p className="text-sm text-brown-600 dark:text-cream-200 print:text-gray-700 whitespace-pre-wrap">{r.notes}</p>
            </div>
          )}

          <p className="text-center text-sm text-brown-400 dark:text-brown-100 print:text-gray-500 pt-2">
            Thank you for choosing {settings.businessName || 'Cozy Stays'} — we look forward to hosting you.
          </p>
        </div>
      </div>
    </div>
  )
}

function Detail({ label, value, sub }) {
  return (
    <div>
      <p className="text-xs font-bold uppercase tracking-wider text-brown-400">{label}</p>
      <p className="font-bold text-brown-900 dark:text-cream-100 print:text-black mt-0.5">{value}</p>
      {sub && <p className="text-xs text-brown-400">{sub}</p>}
    </div>
  )
}

function Row({ label, value, strong, muted }) {
  return (
    <div className="flex items-center justify-between">
      <span className={`${strong ? 'font-bold text-brown-900 dark:text-cream-100 print:text-black' : muted ? 'text-brown-500 dark:text-brown-100 print:text-gray-600' : ''}`}>{label}</span>
      <span className={`${strong ? 'font-bold text-brown-900 dark:text-cream-100 print:text-black' : 'text-brown-700 dark:text-cream-200 print:text-black'}`}>{value}</span>
    </div>
  )
}
