import type { ReactNode } from 'react'
import LudoMark from './LudoMark'

/** Top-of-screen brand row shared by every tab. */
export default function ScreenHeader({ title, kicker, action }: { title: string; kicker: string; action?: ReactNode }) {
  return (
    <header className="flex items-center gap-3 pb-4">
      <LudoMark size={44} />
      <div className="min-w-0 flex-1">
        <p className="text-[12px] font-extrabold tracking-[0.14em] text-ink-soft uppercase">{kicker}</p>
        <h1 className="truncate font-display text-[30px] leading-[1.05] text-ink">{title}</h1>
      </div>
      {action}
    </header>
  )
}

export function SectionTitle({ icon, title, aside }: { icon?: ReactNode; title: string; aside?: ReactNode }) {
  return (
    <div className="mt-7 mb-3 flex items-center gap-2">
      {icon}
      <h2 className="font-display text-[22px] leading-none text-ink">{title}</h2>
      <span className="h-[2px] flex-1 rounded-full bg-ink/10" />
      {aside}
    </div>
  )
}
