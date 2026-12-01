import { Crown, Rocket, Target } from 'lucide-react'
import { TOKENS } from '@/lib/scoring'
import type { Badge, BadgeId } from '@/lib/stats'
import Pawn from './Pawn'
import WoodenSpoonIcon from './WoodenSpoonIcon'

function BadgeIcon({ id, color }: { id: BadgeId; color: string }) {
  if (id === 'forties') return <Crown size={20} strokeWidth={2.5} color={color} />
  if (id === 'consistency') return <Target size={20} strokeWidth={2.5} color={color} />
  if (id === 'comeback') return <Rocket size={20} strokeWidth={2.5} color={color} />
  return <WoodenSpoonIcon size={20} strokeWidth={2.6} className="" />
}

export default function BadgeCard({ badge, index }: { badge: Badge; index: number }) {
  const t = badge.holder ? TOKENS[badge.holder.id] : null
  return (
    <li
      className="tile relative flex animate-rise flex-col overflow-hidden p-3.5"
      style={{ background: t ? t.tint : undefined, animationDelay: `${index * 80}ms` }}
    >
      <span
        className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-ink"
        style={{ background: t ? t.base : 'var(--color-ivory-deep)', color: t ? t.onBase : 'var(--color-ink)', boxShadow: '0 2px 0 0 var(--color-edge)' }}
      >
        <BadgeIcon id={badge.id} color="currentColor" />
      </span>
      <p className="mt-2.5 font-display text-[18px] leading-[1.1]">{badge.title}</p>
      <p className="mt-0.5 text-[12px] leading-snug font-semibold text-ink-soft">{badge.description}</p>
      <div className="mt-auto flex items-center gap-2 pt-3">
        {badge.holder ? (
          <>
            <Pawn color={badge.holder.id} size={24} />
            <span className="min-w-0 truncate text-[15px] font-black">{badge.holder.name}</span>
          </>
        ) : (
          <span className="text-[13px] font-extrabold text-ink-soft">Up for grabs</span>
        )}
      </div>
      <span className="mt-2 self-start rounded-full border-2 border-ink bg-paper px-2.5 py-0.5 text-[12px] font-extrabold">{badge.stat}</span>
    </li>
  )
}
