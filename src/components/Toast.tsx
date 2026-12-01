import { useEffect } from 'react'

export interface ToastState {
  id: number
  message: string
  detail?: string
  action?: { label: string; onClick: () => void }
}

export default function Toast({ toast, onDismiss }: { toast: ToastState | null; onDismiss: () => void }) {
  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(onDismiss, toast.action ? 5000 : 3200)
    return () => window.clearTimeout(timer)
  }, [toast, onDismiss])

  return (
    <div
      className="pointer-events-none fixed inset-x-0 bottom-[calc(max(env(safe-area-inset-bottom),0.625rem)+7.75rem)] z-[60] mx-auto flex max-w-[480px] justify-center px-4"
      aria-live="polite"
    >
      {toast && (
        <div
          key={toast.id}
          className="pointer-events-auto flex w-full animate-toast-in items-center gap-3 rounded-2xl border-2 border-ink bg-night px-4 py-3 text-cream shadow-[0_4px_0_0_#00000040]"
        >
          <div className="min-w-0 flex-1">
            <p className="font-display text-[17px] leading-tight">{toast.message}</p>
            {toast.detail && <p className="mt-0.5 truncate text-[13px] font-semibold text-cream/70">{toast.detail}</p>}
          </div>
          {toast.action && (
            <button
              type="button"
              onClick={() => {
                toast.action!.onClick()
                onDismiss()
              }}
              className="min-h-11 shrink-0 rounded-xl bg-gold px-4 text-sm font-extrabold text-ink"
            >
              {toast.action.label}
            </button>
          )}
        </div>
      )}
    </div>
  )
}
