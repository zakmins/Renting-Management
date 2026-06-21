export function Card({ className = '', children, as: Comp = 'div', ...props }) {
  return (
    <Comp className={`card theme-transition ${className}`} {...props}>
      {children}
    </Comp>
  )
}

export function CardBody({ className = '', children }) {
  return <div className={`p-5 sm:p-6 ${className}`}>{children}</div>
}

export function SectionTitle({ icon: Icon, title, action, className = '' }) {
  return (
    <div className={`flex items-center justify-between gap-3 mb-4 ${className}`}>
      <h2 className="flex items-center gap-2 text-lg font-bold text-brown-900 dark:text-cream-100">
        {Icon && <Icon className="h-5 w-5 text-clay-500" />}
        {title}
      </h2>
      {action}
    </div>
  )
}
