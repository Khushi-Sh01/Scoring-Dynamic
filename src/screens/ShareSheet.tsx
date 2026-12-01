import { Fragment, useEffect, useState } from 'react'
import { Check, Copy, MessageCircle, Share2 } from 'lucide-react'
import Sheet from '@/components/Sheet'

/** Renders WhatsApp *bold* and _italic_ markers so the preview matches the chat. */
function WhatsAppPreview({ text }: { text: string }) {
  return (
    <>
      {text.split('\n').map((line, i) => (
        <Fragment key={i}>
          {line.split(/(\*[^*]+\*|_[^_]+_)/g).map((part, j) =>
            part.startsWith('*') && part.endsWith('*') && part.length > 2 ? (
              <strong key={j} className="font-black">
                {part.slice(1, -1)}
              </strong>
            ) : part.startsWith('_') && part.endsWith('_') && part.length > 2 ? (
              <em key={j}>{part.slice(1, -1)}</em>
            ) : (
              <Fragment key={j}>{part}</Fragment>
            ),
          )}
          {'\n'}
        </Fragment>
      ))}
    </>
  )
}

async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    const area = document.createElement('textarea')
    area.value = text
    area.style.position = 'fixed'
    area.style.opacity = '0'
    document.body.appendChild(area)
    area.select()
    const ok = document.execCommand('copy')
    area.remove()
    return ok
  }
}

export default function ShareSheet({ open, onClose, text, subtitle }: { open: boolean; onClose: () => void; text: string; subtitle: string }) {
  const [copied, setCopied] = useState(false)
  const canNativeShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function'

  useEffect(() => {
    if (!copied) return
    const timer = window.setTimeout(() => setCopied(false), 2200)
    return () => window.clearTimeout(timer)
  }, [copied])

  const footer = (
    <div className="grid grid-cols-2 gap-2.5">
      <a
        href={`https://wa.me/?text=${encodeURIComponent(text)}`}
        target="_blank"
        rel="noopener noreferrer"
        className="tile press col-span-2 flex min-h-14 items-center justify-center gap-2 rounded-2xl bg-[#1FAF5A] px-4 font-display text-[19px] text-white"
      >
        <MessageCircle size={21} strokeWidth={2.5} /> Send to WhatsApp
      </a>
      <button
        type="button"
        onClick={async () => setCopied(await copyText(text))}
        className={`tile press flex min-h-12 items-center justify-center gap-2 rounded-2xl px-3 font-extrabold ${canNativeShare ? '' : 'col-span-2'} ${copied ? 'bg-gold' : ''}`}
      >
        {copied ? <Check size={18} strokeWidth={3} /> : <Copy size={18} strokeWidth={2.5} />}
        {copied ? 'Copied!' : 'Copy text'}
      </button>
      {canNativeShare && (
        <button
          type="button"
          onClick={() => navigator.share({ text }).catch(() => undefined)}
          className="tile press flex min-h-12 items-center justify-center gap-2 rounded-2xl px-3 font-extrabold"
        >
          <Share2 size={18} strokeWidth={2.5} /> More apps
        </button>
      )}
    </div>
  )

  return (
    <Sheet open={open} onClose={onClose} title="Share the scoreboard" subtitle={subtitle} footer={footer}>
      <div className="rounded-[22px] border-2 border-ink bg-[#E2F6D3] p-1.5 shadow-[0_4px_0_0_var(--color-edge)]">
        <div className="relative rounded-[16px] rounded-tr-[4px] bg-[#D4F4BF] px-4 py-3.5">
          <p className="text-[14px] leading-relaxed font-semibold break-words whitespace-pre-wrap text-[#1F1A2E]">
            <WhatsAppPreview text={text} />
          </p>
        </div>
      </div>
      <p className="mt-3 text-center text-[12px] font-bold text-ink-soft">Bold and italics show up automatically in WhatsApp.</p>
    </Sheet>
  )
}
