import { Card } from './ui'

export default function StatCard({ icon: Icon, label, value, sub, tone = 'clay', className = '' }) {
  const tones = {
    clay: 'bg-rose-100 text-rose-600 dark:bg-rose-500/15 dark:text-rose-300',
    sage: 'bg-sage-soft text-sage-deep dark:bg-sage-deep/30 dark:text-sage-soft',
    amber: 'bg-amber-soft text-amber-700 dark:bg-amber/20 dark:text-amber-soft',
    violet: 'bg-clay-100 text-clay-600 dark:bg-clay-500/20 dark:text-clay-200',
    brown: 'bg-cream-200 text-brown-600 dark:bg-night-200 dark:text-cream-200',
  }
  return (
    <Card className={`p-5 ${className}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-brown-400 dark:text-brown-100">{label}</p>
          <p className="mt-1.5 font-serif text-xl sm:text-2xl font-bold text-brown-900 dark:text-cream-100 leading-tight tracking-tight">
            {value}
          </p>
          {sub && <p className="mt-1 text-xs font-medium text-brown-400 dark:text-brown-100">{sub}</p>}
        </div>
        {Icon && (
          <div className={`grid place-items-center h-11 w-11 rounded-2xl shrink-0 ${tones[tone]}`}>
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>
    </Card>
  )
}
