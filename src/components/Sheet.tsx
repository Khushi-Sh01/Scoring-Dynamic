import { useEffect, useId, useState, type ReactNode } from 'react'
import { X } from 'lucide-react'

interface SheetProps {
  open: boolean
  onClose: () => void
  title: string
  subtitle?: string
  children: ReactNode
  footer?: ReactNode
  accent?: ReactNode
}

/** Mobile bottom sheet with slide-up/slide-down animation and scroll lock. */
export default function Sheet({ open, onClose, title, subtitle, children, footer, accent }: SheetProps) {
  const [mounted, setMounted] = useState(open)
  const titleId = useId()

  useEffect(() => {
    if (open) {
      setMounted(true)
      return
    }
    const timer = window.setTimeout(() => setMounted(false), 260)
    return () => window.clearTimeout(timer)
  }, [open])

  useEffect(() => {
    if (!open) return
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = previous
      window.removeEventListener('keydown', onKey)
    }
  }, [open, onClose])

  if (!mounted) return null

  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-labelledby={titleId}>
      <button
        type="button"
        aria-label="Close"
        onClick={onClose}
        className={`absolute inset-0 bg-[#0B0910]/60 backdrop-blur-[2px] ${open ? 'animate-fade-in' : 'animate-fade-out'}`}
      />
      <div
        className={`absolute inset-x-0 bottom-0 mx-auto flex max-h-[94dvh] w-full max-w-[480px] flex-col rounded-t-[32px] border-2 border-b-0 border-ink bg-ivory ${open ? 'animate-sheet-up' : 'animate-sheet-down'}`}
      >
        <div className="mx-auto mt-2.5 h-1.5 w-12 shrink-0 rounded-full bg-ink/20" />
        <header className="flex shrink-0 items-start gap-3 px-5 pt-3 pb-3">
          {accent}
          <div className="min-w-0 flex-1">
            <h2 id={titleId} className="font-display text-[26px] leading-tight text-ink">
              {title}
            </h2>
            {subtitle && <p className="mt-0.5 text-sm font-semibold text-ink-soft">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="tile press flex h-11 w-11 shrink-0 items-center justify-center rounded-full"
          >
            <X size={20} strokeWidth={2.6} />
          </button>
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-4">{children}</div>
        {footer && (
          <div className="shrink-0 border-t-2 border-ink/10 bg-ivory px-5 pt-3 pb-[max(env(safe-area-inset-bottom),1rem)]">
            {footer}
          </div>
        )}
      </div>
    </div>
  )
}
