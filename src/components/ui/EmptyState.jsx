export function EmptyState({ icon: Icon, title, message, action, className = '' }) {
  return (
    <div
      className={`flex flex-col items-center justify-center text-center px-6 py-14 ${className}`}
    >
      {Icon && (
        <div className="mb-4 grid place-items-center h-16 w-16 rounded-3xl bg-cream-200 dark:bg-night-200 text-clay-400">
          <Icon className="h-8 w-8" strokeWidth={1.75} />
        </div>
      )}
      <h3 className="text-lg font-bold text-brown-900 dark:text-cream-100">{title}</h3>
      {message && (
        <p className="mt-1.5 max-w-sm text-sm text-brown-500 dark:text-brown-100 leading-relaxed">
          {message}
        </p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}
