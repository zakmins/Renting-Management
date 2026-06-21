import { createContext, useContext, useCallback, useState, useRef } from 'react'
import { createPortal } from 'react-dom'
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react'

const ToastContext = createContext(null)

const ICONS = {
  success: CheckCircle2,
  error: AlertCircle,
  info: Info,
}
const TONES = {
  success: 'border-sage/40 text-sage-deep dark:text-sage-soft',
  error: 'border-rose-300 text-rose-700 dark:text-rose-300',
  info: 'border-amber/40 text-amber-700 dark:text-amber-soft',
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const idRef = useRef(0)

  const dismiss = useCallback((id) => {
    setToasts((t) => t.filter((x) => x.id !== id))
  }, [])

  const toast = useCallback(
    (message, type = 'success', duration = 3200) => {
      const id = ++idRef.current
      setToasts((t) => [...t, { id, message, type }])
      if (duration) setTimeout(() => dismiss(id), duration)
      return id
    },
    [dismiss]
  )

  const api = {
    toast,
    success: (m, d) => toast(m, 'success', d),
    error: (m, d) => toast(m, 'error', d ?? 4500),
    info: (m, d) => toast(m, 'info', d),
  }

  return (
    <ToastContext.Provider value={api}>
      {children}
      {createPortal(
        <div className="fixed bottom-4 sm:bottom-6 left-1/2 -translate-x-1/2 z-[60] flex flex-col gap-2 w-[calc(100%-2rem)] max-w-sm">
          {toasts.map((t) => {
            const Icon = ICONS[t.type] || Info
            return (
              <div
                key={t.id}
                className={`flex items-start gap-3 rounded-2xl bg-card dark:bg-night-300 border ${TONES[t.type]} shadow-cozy-lg px-4 py-3 animate-scale-in`}
                role="status"
              >
                <Icon className="h-5 w-5 shrink-0 mt-0.5" />
                <p className="flex-1 text-sm font-semibold text-brown-800 dark:text-cream-100">
                  {t.message}
                </p>
                <button
                  onClick={() => dismiss(t.id)}
                  className="shrink-0 text-brown-300 hover:text-brown-600 dark:hover:text-cream-100"
                  aria-label="Dismiss"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            )
          })}
        </div>,
        document.body
      )}
    </ToastContext.Provider>
  )
}

export function useToast() {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast must be used within <ToastProvider>')
  return ctx
}
