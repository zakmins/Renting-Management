import { useMemo, useState } from 'react'
import { Users, Search, Phone, Mail, Star, Moon, MapPin } from 'lucide-react'
import { useData } from '../context/DataContext'
import { useModals } from '../context/ModalContext'
import { Card, EmptyState, Input, Badge } from '../components/ui'
import { buildGuestDirectory } from '../lib/stats'
import { formatCurrency, formatDate, initials, pluralizeNights } from '../lib/format'

export default function Guests() {
  const { reservations, getProperty } = useData()
  const { openReservation } = useModals()
  const [search, setSearch] = useState('')
  const [openKey, setOpenKey] = useState(null)

  const guests = useMemo(() => buildGuestDirectory(reservations), [reservations])
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return guests
    return guests.filter((g) => `${g.name} ${g.phone} ${g.email}`.toLowerCase().includes(q))
  }, [guests, search])

  const returningCount = guests.filter((g) => g.returning).length

  if (guests.length === 0) {
    return (
      <Card>
        <EmptyState
          icon={Users}
          title="No guests yet"
          message="As soon as you add bookings, your guests will appear here with their stay history and totals."
        />
      </Card>
    )
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-sm text-brown-500 dark:text-brown-100">
          <Badge>{guests.length} guests</Badge>
          {returningCount > 0 && (
            <Badge className="bg-amber-soft text-amber-700 dark:bg-amber/20 dark:text-amber-soft">
              <Star className="h-3 w-3" /> {returningCount} returning
            </Badge>
          )}
        </div>
        <div className="relative sm:w-72">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-brown-300" />
          <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search guests…" className="pl-10" />
        </div>
      </div>

      {filtered.length === 0 ? (
        <Card>
          <EmptyState icon={Search} title="No matches" message="Try a different search." />
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((g) => {
            const isOpen = openKey === g.key
            return (
              <Card key={g.key} className="p-5">
                <div className="flex items-start gap-3">
                  <div className="grid place-items-center h-12 w-12 rounded-full bg-clay-500 text-cream-50 font-bold shrink-0">
                    {initials(g.name) || '?'}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-bold text-brown-900 dark:text-cream-100 truncate">{g.name}</h3>
                      {g.returning && (
                        <span className="chip bg-amber-soft text-amber-700 dark:bg-amber/20 dark:text-amber-soft">
                          <Star className="h-3 w-3" /> Returning
                        </span>
                      )}
                    </div>
                    <div className="mt-1 space-y-0.5 text-sm text-brown-500 dark:text-brown-100">
                      {g.phone && (
                        <a href={`tel:${g.phone}`} className="flex items-center gap-1.5 hover:text-clay-600">
                          <Phone className="h-3.5 w-3.5" /> {g.phone}
                        </a>
                      )}
                      {g.email && (
                        <a href={`mailto:${g.email}`} className="flex items-center gap-1.5 hover:text-clay-600 truncate">
                          <Mail className="h-3.5 w-3.5 shrink-0" /> <span className="truncate">{g.email}</span>
                        </a>
                      )}
                    </div>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                  <Stat label="Stays" value={g.visits} />
                  <Stat label="Nights" value={g.totalNights} />
                  <Stat label="Spent" value={formatCurrency(g.totalSpent, { withSuffix: false })} />
                </div>

                <button
                  onClick={() => setOpenKey(isOpen ? null : g.key)}
                  className="mt-4 w-full text-sm font-semibold text-clay-600 hover:text-clay-700"
                >
                  {isOpen ? 'Hide stays' : `View ${pluralizeNights(g.visits).replace('nights', g.visits === 1 ? 'stay' : 'stays').replace('night', 'stay')}`}
                </button>

                {isOpen && (
                  <ul className="mt-3 space-y-2 animate-fade-in">
                    {[...g.stays].sort((a, b) => (a.checkIn < b.checkIn ? 1 : -1)).map((r) => {
                      const p = getProperty(r.propertyId)
                      return (
                        <li key={r.id}>
                          <button
                            onClick={() => openReservation({ id: r.id })}
                            className="w-full text-left rounded-xl bg-cream-100 dark:bg-night-400 px-3 py-2 hover:bg-cream-200 dark:hover:bg-night-200 transition-colors"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-sm font-semibold text-brown-700 dark:text-cream-200 inline-flex items-center gap-1.5 min-w-0">
                                <MapPin className="h-3.5 w-3.5 shrink-0" style={{ color: p?.colorTag }} />
                                <span className="truncate">{p?.name || 'Property'}</span>
                              </span>
                              <span className="text-sm font-bold text-brown-900 dark:text-cream-100 shrink-0">{formatCurrency(r.totalAmount)}</span>
                            </div>
                            <div className="mt-0.5 text-xs text-brown-400 dark:text-brown-100">
                              {formatDate(r.checkIn)} · {pluralizeNights(r.nights)}
                            </div>
                          </button>
                        </li>
                      )
                    })}
                  </ul>
                )}
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}

function Stat({ label, value }) {
  return (
    <div className="rounded-xl bg-cream-100 dark:bg-night-400 py-2">
      <div className="font-bold text-brown-900 dark:text-cream-100">{value}</div>
      <div className="text-[11px] font-semibold text-brown-400 dark:text-brown-100 uppercase tracking-wide">{label}</div>
    </div>
  )
}
