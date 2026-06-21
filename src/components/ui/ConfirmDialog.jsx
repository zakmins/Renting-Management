import { AlertTriangle } from 'lucide-react'
import { Modal } from './Modal'
import Button from './Button'

/**
 * A confirm dialog used before any destructive action. Controlled via `open`.
 */
export function ConfirmDialog({
  open,
  onCancel,
  onConfirm,
  title = 'Are you sure?',
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  tone = 'danger', // 'danger' | 'primary'
  loading = false,
}) {
  return (
    <Modal
      open={open}
      onClose={onCancel}
      title={title}
      footer={
        <>
          <Button variant="secondary" onClick={onCancel} disabled={loading}>
            {cancelLabel}
          </Button>
          <Button
            variant={tone === 'danger' ? 'primary' : 'primary'}
            onClick={onConfirm}
            disabled={loading}
            className={tone === 'danger' ? 'bg-rose-600 hover:bg-rose-700' : ''}
          >
            {confirmLabel}
          </Button>
        </>
      }
    >
      <div className="flex gap-4">
        <div
          className={`shrink-0 grid place-items-center h-11 w-11 rounded-full ${
            tone === 'danger'
              ? 'bg-rose-100 text-rose-600 dark:bg-rose-500/15 dark:text-rose-300'
              : 'bg-sage-soft text-sage-deep'
          }`}
        >
          <AlertTriangle className="h-5 w-5" />
        </div>
        <p className="text-brown-700 dark:text-cream-200 leading-relaxed pt-1.5">{message}</p>
      </div>
    </Modal>
  )
}
