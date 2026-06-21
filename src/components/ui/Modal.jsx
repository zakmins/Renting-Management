import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'

export function Modal({ open, onClose, title, subtitle, children, size = 'md', footer }) {
  const panelRef = useRef(null)

  useEffect(() => {
    if (!open) return
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.()
    }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [open, onClose])

  if (!open) return null

  const sizes = {
    sm: 'max-w-md',
    md: 'max-w-lg',
    lg: 'max-w-2xl',
    xl: 'max-w-4xl',
  }

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        className="absolute inset-0 bg-brown-900/40 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        ref={panelRef}
        className={`relative w-full ${sizes[size]} bg-card dark:bg-night-300 rounded-t-3xl sm:rounded-3xl shadow-cozy-lg
                    border border-cream-200 dark:border-night-200 animate-scale-in max-h-[92vh] flex flex-col`}
      >
        {(title || onClose) && (
          <div className="flex items-start justify-between gap-4 p-5 sm:p-6 border-b border-cream-200 dark:border-night-200">
            <div className="min-w-0">
              {title && (
                <h3 className="text-xl font-bold text-brown-900 dark:text-cream-100 truncate">{title}</h3>
              )}
              {subtitle && <p className="mt-0.5 text-sm text-brown-500 dark:text-brown-100">{subtitle}</p>}
            </div>
            <button
              onClick={onClose}
              className="shrink-0 rounded-full p-2 text-brown-400 hover:bg-cream-200 hover:text-brown-700 dark:hover:bg-night-200 transition-colors"
              aria-label="Close"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        )}
        <div className="overflow-y-auto p-5 sm:p-6 flex-1">{children}</div>
        {footer && (
          <div className="flex items-center justify-end gap-3 p-4 sm:p-5 border-t border-cream-200 dark:border-night-200 bg-cream-50/60 dark:bg-night-400/40 rounded-b-3xl">
            {footer}
          </div>
        )}
      </div>
    </div>,
    document.body
  )
}
