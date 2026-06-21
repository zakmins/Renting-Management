import { useMemo } from 'react'
import { Wallet, AlertCircle, TrendingUp, PieChart as PieIcon, FileDown, Building2, CircleDollarSign } from 'lucide-react'
import { useData } from '../context/DataContext'
import { Card, SectionTitle, Button, EmptyState } from '../components/ui'
import StatCard from '../components/StatCard'
import { RevenueChart, SourcePieChart, PIE_COLORS } from '../components/charts'
import {
  totalCollected, totalOutstanding, totalBooked, revenueSeries,
  revenueByProperty, revenueBySource,
} from '../lib/stats'
import { reservationsToCsv, downloadFile, timestampForFilename } from '../lib/csv'
import { useToast } from '../components/ui/Toast'
import { formatCurrency } from '../lib/format'

export default function Finances() {
  const { reservations, properties } = useData()
  const toast = useToast()

  const collected = totalCollected(reservations)
  const outstanding = totalOutstanding(reservations)
  const booked = totalBooked(reservations)
  const collectRate = booked > 0 ? Math.round((collected / booked) * 100) : 0

  const revenue = useMemo(() => revenueSeries(reservations, 6), [reservations])
  const byProperty = useMemo(() => revenueByProperty(reservations, properties), [reservations, properties])
  const bySource = useMemo(() => revenueBySource(reservations), [reservations])
  const maxProp = Math.max(1, ...byProperty.map((p) => p.collected))
  const sourceTotal = bySource.reduce((s, x) => s + x.value, 0)

  const exportCsv = () => {
    if (!reservations.length) return toast.info('No reservations to export yet.')
    const csv = reservationsToCsv(reservations, properties)
    downloadFile(`cozy-stays-reservations-${timestampForFilename()}.csv`, csv, 'text/csv')
    toast.success(`Exported ${reservations.length} reservations to CSV.`)
  }

  if (reservations.length === 0) {
    return (
      <Card>
        <EmptyState
          icon={Wallet}
          title="No financial data yet"
          message="Once you start taking bookings, your revenue, balances and breakdowns will appear here."
        />
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-end">
        <Button variant="secondary" onClick={exportCsv}>
          <FileDown className="h-4 w-4" /> Export CSV
        </Button>
      </div>

      {/* Summary */}
      <div className="grid gap-4 grid-cols-2 xl:grid-cols-4">
        <StatCard icon={Wallet} tone="sage" label="Collected" value={formatCurrency(collected)} sub="All time" />
        <StatCard icon={AlertCircle} tone="clay" label="Outstanding" value={formatCurrency(outstanding)} sub="To collect" />
        <StatCard icon={CircleDollarSign} tone="amber" label="Total booked" value={formatCurrency(booked)} sub="Collected + outstanding" />
        <StatCard icon={TrendingUp} tone="brown" label="Collection rate" value={`${collectRate}%`} sub="Of booked value" />
      </div>

      <div className="grid gap-5 lg:grid-cols-5">
        {/* Revenue trend */}
        <Card className="p-5 lg:col-span-3">
          <SectionTitle icon={TrendingUp} title="Revenue · last 6 months" />
          <RevenueChart data={revenue} height={260} />
        </Card>

        {/* By source */}
        <Card className="p-5 lg:col-span-2">
          <SectionTitle icon={PieIcon} title="By booking source" />
          {sourceTotal === 0 ? (
            <p className="text-sm text-brown-400 py-10 text-center">No revenue recorded yet.</p>
          ) : (
            <>
              <SourcePieChart data={bySource} height={200} />
              <ul className="mt-4 space-y-1.5">
                {bySource.map((s, i) => (
                  <li key={s.source} className="flex items-center justify-between text-sm">
                    <span className="inline-flex items-center gap-2 text-brown-600 dark:text-cream-200">
                      <span className="h-3 w-3 rounded-full" style={{ backgroundColor: PIE_COLORS[i % PIE_COLORS.length] }} />
                      {s.source}
                    </span>
                    <span className="font-semibold text-brown-900 dark:text-cream-100">
                      {formatCurrency(s.value)} <span className="text-brown-300 font-medium">· {Math.round((s.value / sourceTotal) * 100)}%</span>
                    </span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </Card>
      </div>

      {/* By property */}
      <Card className="p-5">
        <SectionTitle icon={Building2} title="Revenue by property" />
        <div className="space-y-4">
          {byProperty.map((p) => (
            <div key={p.id}>
              <div className="flex items-center justify-between gap-3 mb-1.5">
                <span className="inline-flex items-center gap-2 font-semibold text-brown-700 dark:text-cream-200 min-w-0">
                  <span className="h-3 w-3 rounded-full shrink-0" style={{ backgroundColor: p.color }} />
                  <span className="truncate">{p.name}</span>
                  <span className="text-xs text-brown-300 shrink-0">({p.bookings})</span>
                </span>
                <span className="text-sm font-bold text-brown-900 dark:text-cream-100 shrink-0">
                  {formatCurrency(p.collected)}
                  {p.outstanding > 0 && (
                    <span className="ml-2 text-xs font-semibold text-rose-500">+{formatCurrency(p.outstanding)} due</span>
                  )}
                </span>
              </div>
              <div className="h-2.5 rounded-full bg-cream-200 dark:bg-night-400 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all"
                  style={{ width: `${(p.collected / maxProp) * 100}%`, backgroundColor: p.color }}
                />
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}
