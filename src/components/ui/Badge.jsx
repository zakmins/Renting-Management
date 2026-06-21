// Warm-toned status & payment badges.

const PAYMENT_STYLES = {
  paid: 'bg-sage-soft text-sage-deep dark:bg-sage-deep/30 dark:text-sage-soft',
  partial: 'bg-amber-soft text-amber-700 dark:bg-amber/20 dark:text-amber-soft',
  unpaid: 'bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300',
}
const PAYMENT_LABEL = { paid: 'Paid', partial: 'Partial', unpaid: 'Unpaid' }

const STATUS_STYLES = {
  pending: 'bg-cream-300 text-brown-700 dark:bg-night-200 dark:text-cream-200',
  confirmed: 'bg-sage-soft text-sage-deep dark:bg-sage-deep/30 dark:text-sage-soft',
  'checked-in': 'bg-clay-100 text-clay-700 dark:bg-clay-500/20 dark:text-clay-200',
  'checked-out': 'bg-brown-50 text-brown-500 dark:bg-night-200 dark:text-brown-100',
  cancelled: 'bg-cream-200 text-brown-300 line-through dark:bg-night-400 dark:text-brown-300',
}
const STATUS_LABEL = {
  pending: 'Pending',
  confirmed: 'Confirmed',
  'checked-in': 'Checked in',
  'checked-out': 'Checked out',
  cancelled: 'Cancelled',
}

export function PaymentBadge({ status, className = '' }) {
  return (
    <span className={`chip ${PAYMENT_STYLES[status] || PAYMENT_STYLES.unpaid} ${className}`}>
      {PAYMENT_LABEL[status] || status}
    </span>
  )
}

export function StatusBadge({ status, className = '' }) {
  return (
    <span className={`chip ${STATUS_STYLES[status] || STATUS_STYLES.pending} ${className}`}>
      {STATUS_LABEL[status] || status}
    </span>
  )
}

export function Badge({ children, className = '' }) {
  return (
    <span
      className={`chip bg-cream-200 text-brown-600 dark:bg-night-200 dark:text-cream-200 ${className}`}
    >
      {children}
    </span>
  )
}
