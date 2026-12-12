import { useEffect, useRef } from 'react'
import { buttonClass, secondaryClass } from '../../utility/styles'
import { getApiError } from '../../utility/apiError'

function ConfirmDialog({
  title,
  children,
  onClose,
  onConfirm,
  pending = false,
  error,
  errorFallback,
  confirmLabel = 'Confirm',
  confirmClassName = buttonClass,
}) {
  const dialog = useRef(null)
  useEffect(() => {
    const element = dialog.current
    const trigger = document.activeElement
    element.showModal()
    return () => {
      element.close()
      if (trigger?.isConnected) trigger.focus()
    }
  }, [])
  return (
    <dialog
      ref={dialog}
      onCancel={(event) => {
        event.preventDefault()
        if (!pending) onClose()
      }}
      aria-labelledby="confirmation-title"
      className="m-auto max-h-[90dvh] w-[calc(100%_-_2rem)] max-w-lg overflow-y-auto rounded-panel border border-line bg-surface p-6 text-ink shadow-2xl backdrop:bg-dialog-scrim sm:p-8"
    >
      <h2 id="confirmation-title" className="text-2xl font-semibold">
        {title}
      </h2>
      <div className="my-6 space-y-3">{children}</div>
      {error ? (
        <p role="alert" className="my-4 text-danger">
          {getApiError(error, errorFallback)}
        </p>
      ) : null}
      <div className="flex flex-wrap justify-end gap-3">
        <button
          type="button"
          disabled={pending}
          onClick={onClose}
          className={secondaryClass}
        >
          Go back
        </button>
        <button
          type="button"
          disabled={pending}
          onClick={onConfirm}
          className={confirmClassName}
        >
          {pending ? 'Saving…' : confirmLabel}
        </button>
      </div>
    </dialog>
  )
}
export default ConfirmDialog
