import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import {
  Wallet, AlertCircle, TrendingUp, BedDouble, ArrowRight, LogIn, LogOut,
  Sparkles, BellRing, Plus,
} from 'lucide-react'
import { useData } from '../context/DataContext'
import { useModals } from '../context/ModalContext'
import { Card, SectionTitle, EmptyState, Button } from '../components/ui'
import StatCard from '../components/StatCard'
import ReservationRow from '../components/ReservationRow'
import { RevenueChart, OccupancyChart } from '../components/charts'
import {
  totalCollected, totalOutstanding, collectedInMonth, occupancyForMonth,
  revenueSeries, occupancyByProperty,
} from '../lib/stats'
import { formatCurrency, formatPercent, formatDateShort } from '../lib/format'
import { differenceInCalendarDays, parseISO, isValid } from 'date-fns'

export default function Dashboard() {
  const { reservations, properties, getProperty } = useData()
  const { openReservation } = useModals()
  const now = new Date()

  const kpis = useMemo(
    () => ({
      collected: totalCollected(reservations),
      outstanding: totalOutstanding(reservations),
      monthRevenue: collectedInMonth(reservations, now),
      occupancy: occupancyForMonth(reservations, properties, now),
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [reservations, properties]
  )

  const revenue = useMemo(() => revenueSeries(reservations, 6, now), [reservations]) // eslint-disable-line
  const occByProp = useMemo(() => occupancyByProperty(reservations, properties, now), [reservations, properties]) // eslint-disable-line

  const needsAttention = useMemo(
    () =>
      reservations
        .filter((r) => r.status !== 'cancelled' && r.balanceDue > 0)
        .sort((a, b) => b.balanceDue - a.balanceDue)
        .slice(0, 6),
    [reservations]
  )

  const { checkIns, checkOuts } = useMemo(() => {
    const within7 = (dateStr) => {
      const d = parseISO(dateStr)
      if (!isValid(d)) return false
      const diff = differenceInCalendarDays(d, now)
      return diff >= 0 && diff <= 7
    }
    const active = reservations.filter((r) => r.status !== 'cancelled')
    return {
      checkIns: active
        .filter((r) => within7(r.checkIn) && r.status !== 'checked-out')
        .sort((a, b) => (a.checkIn < b.checkIn ? -1 : 1)),
      checkOuts: active
        .filter((r) => within7(r.checkOut) && r.status === 'checked-in')
        .sort((a, b) => (a.checkOut < b.checkOut ? -1 : 1)),
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reservations])

  const hasData = properties.length > 0

  if (!hasData) {
    return (
      <Card>
        <EmptyState
          icon={Sparkles}
          title="Welcome to Cozy Stays"
          message="Add your first property to start managing bookings, calendars and finances — all in one place."
          action={
            <Button as={Link} to="/properties">
              Get started
            </Button>
          }
        />
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      {/* KPIs */}
      <div className="grid gap-4 grid-cols-2 xl:grid-cols-4">
        <StatCard icon={Wallet} tone="sage" label="Revenue collected" value={formatCurrency(kpis.collected)} sub="All time" />
        <StatCard icon={AlertCircle} tone="clay" label="Outstanding balance" value={formatCurrency(kpis.outstanding)} sub="To be collected" />
        <StatCard icon={TrendingUp} tone="amber" label="This month" value={formatCurrency(kpis.monthRevenue)} sub="Collected so far" />
        <StatCard icon={BedDouble} tone="brown" label="Occupancy" value={formatPercent(kpis.occupancy)} sub="This month" />
      </div>

      {/* Charts */}
      <div className="grid gap-5 lg:grid-cols-5">
        <Card className="p-5 lg:col-span-3">
          <SectionTitle icon={TrendingUp} title="Revenue · last 6 months" />
          <RevenueChart data={revenue} />
        </Card>
        <Card className="p-5 lg:col-span-2">
          <SectionTitle icon={BedDouble} title="Occupancy by property" />
          {occByProp.length ? (
            <OccupancyChart data={occByProp} />
          ) : (
            <p className="text-sm text-brown-400 py-10 text-center">No active properties.</p>
          )}
        </Card>
      </div>

      {/* Needs attention + upcoming */}
      <div className="grid gap-5 lg:grid-cols-2">
        <Card className="p-5">
          <SectionTitle
            icon={BellRing}
            title="Needs attention"
            action={
              <Link to="/reservations" className="text-sm font-semibold text-clay-600 hover:text-clay-700 inline-flex items-center gap-1">
                All <ArrowRight className="h-4 w-4" />
              </Link>
            }
          />
          {needsAttention.length === 0 ? (
            <EmptyState icon={Sparkles} title="All settled up" message="No outstanding balances right now. Lovely." className="py-8" />
          ) : (
            <div className="space-y-1 -mx-2">
              {needsAttention.map((r) => {
                const p = getProperty(r.propertyId)
                return (
                  <div key={r.id} className="flex items-center gap-2">
                    <div className="flex-1 min-w-0">
                      <ReservationRow reservation={r} propertyName={p?.name} propertyColor={p?.colorTag} onClick={() => openReservation({ id: r.id })} />
                    </div>
                    <span className="shrink-0 mr-2 text-right">
                      <span className="block text-xs text-brown-400">Due</span>
                      <span className="font-bold text-rose-600 dark:text-rose-400">{formatCurrency(r.balanceDue)}</span>
                    </span>
                  </div>
                )
              })}
            </div>
          )}
        </Card>

        <Card className="p-5">
          <SectionTitle icon={LogIn} title="Next 7 days" />
          <div className="space-y-5">
            <UpcomingList title="Arrivals" icon={LogIn} tone="sage" rows={checkIns} dateKey="checkIn" getProperty={getProperty} onOpen={(id) => openReservation({ id })} now={now} />
            <UpcomingList title="Departures" icon={LogOut} tone="clay" rows={checkOuts} dateKey="checkOut" getProperty={getProperty} onOpen={(id) => openReservation({ id })} now={now} />
          </div>
        </Card>
      </div>
    </div>
  )
}

function UpcomingList({ title, icon: Icon, tone, rows, dateKey, getProperty, onOpen, now }) {
  const tones = {
    sage: 'bg-sage-soft text-sage-deep dark:bg-sage-deep/30 dark:text-sage-soft',
    clay: 'bg-clay-100 text-clay-600 dark:bg-clay-800/40 dark:text-clay-200',
  }
  return (
    <div>
      <p className="flex items-center gap-2 text-sm font-bold text-brown-600 dark:text-cream-200 mb-2">
        <span className={`grid place-items-center h-6 w-6 rounded-lg ${tones[tone]}`}>
          <Icon className="h-3.5 w-3.5" />
        </span>
        {title}
        <span className="text-brown-300">({rows.length})</span>
      </p>
      {rows.length === 0 ? (
        <p className="text-sm text-brown-400 dark:text-brown-100 pl-8">Nothing scheduled.</p>
      ) : (
        <ul className="space-y-1">
          {rows.slice(0, 4).map((r) => {
            const p = getProperty(r.propertyId)
            const days = differenceInCalendarDays(parseISO(r[dateKey]), now)
            const when = days === 0 ? 'Today' : days === 1 ? 'Tomorrow' : `In ${days} days`
            return (
              <li key={r.id}>
                <button
                  onClick={() => onOpen(r.id)}
                  className="w-full flex items-center justify-between gap-3 rounded-xl px-3 py-2 hover:bg-cream-100 dark:hover:bg-night-400 transition-colors text-left"
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <span className="h-2 w-2 rounded-full shrink-0" style={{ backgroundColor: p?.colorTag }} />
                    <span className="font-semibold text-brown-800 dark:text-cream-100 truncate">{r.guestName}</span>
                    <span className="text-xs text-brown-400 truncate hidden sm:inline">· {p?.name}</span>
                  </span>
                  <span className="text-xs font-semibold text-brown-500 dark:text-brown-100 shrink-0">
                    {when} · {formatDateShort(r[dateKey])}
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
