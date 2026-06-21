import { useMemo, useState } from 'react'
import { Home, Plus } from 'lucide-react'
import { useData } from '../context/DataContext'
import { useModals } from '../context/ModalContext'
import { Button, EmptyState } from '../components/ui'
import PropertyCard from '../components/PropertyCard'
import { revenueByProperty } from '../lib/stats'

export default function Properties() {
  const { properties, reservations } = useData()
  const { openProperty } = useModals()
  const [filter, setFilter] = useState('active') // active | archived | all

  const statsById = useMemo(() => {
    const rows = revenueByProperty(reservations, properties)
    return new Map(rows.map((r) => [r.id, r]))
  }, [reservations, properties])

  const visible = properties.filter((p) =>
    filter === 'all' ? true : filter === 'archived' ? p.status === 'archived' : p.status === 'active'
  )

  const counts = {
    active: properties.filter((p) => p.status === 'active').length,
    archived: properties.filter((p) => p.status === 'archived').length,
    all: properties.length,
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-xl bg-cream-200 dark:bg-night-300 p-1">
          {['active', 'archived', 'all'].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3.5 py-1.5 text-sm font-semibold rounded-lg capitalize transition-colors ${
                filter === f
                  ? 'bg-card dark:bg-night-100 text-brown-900 dark:text-cream-100 shadow-cozy-sm'
                  : 'text-brown-500 dark:text-brown-100'
              }`}
            >
              {f} <span className="opacity-60">({counts[f]})</span>
            </button>
          ))}
        </div>
        <Button onClick={() => openProperty({})}>
          <Plus className="h-4 w-4" /> Add property
        </Button>
      </div>

      {properties.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={Home}
            title="No properties yet"
            message="Add your first house to start taking bookings and tracking revenue."
            action={
              <Button onClick={() => openProperty({})}>
                <Plus className="h-4 w-4" /> Add your first property
              </Button>
            }
          />
        </div>
      ) : visible.length === 0 ? (
        <div className="card">
          <EmptyState icon={Home} title={`No ${filter} properties`} message="Try a different filter above." />
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {visible.map((p) => (
            <PropertyCard key={p.id} property={p} stats={statsById.get(p.id)} />
          ))}
        </div>
      )}
    </div>
  )
}
