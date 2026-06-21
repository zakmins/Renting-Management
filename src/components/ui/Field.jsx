import { forwardRef } from 'react'

export function Field({ label, htmlFor, error, hint, required, children, className = '' }) {
  return (
    <div className={className}>
      {label && (
        <label htmlFor={htmlFor} className="label">
          {label}
          {required && <span className="text-rose-500"> *</span>}
        </label>
      )}
      {children}
      {hint && !error && <p className="mt-1 text-xs text-brown-400 dark:text-brown-100">{hint}</p>}
      {error && <p className="mt-1 text-xs font-semibold text-rose-600 dark:text-rose-400">{error}</p>}
    </div>
  )
}

export const Input = forwardRef(function Input({ className = '', invalid, ...props }, ref) {
  return (
    <input
      ref={ref}
      className={`input ${invalid ? 'border-rose-400 ring-2 ring-rose-400/20' : ''} ${className}`}
      {...props}
    />
  )
})

export const Textarea = forwardRef(function Textarea({ className = '', rows = 3, ...props }, ref) {
  return <textarea ref={ref} rows={rows} className={`input resize-y ${className}`} {...props} />
})

export const Select = forwardRef(function Select({ className = '', children, ...props }, ref) {
  return (
    <select ref={ref} className={`input appearance-none pr-9 cursor-pointer ${className}`} {...props}>
      {children}
    </select>
  )
})
