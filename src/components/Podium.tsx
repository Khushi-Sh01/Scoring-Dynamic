import { TOKENS } from '@/lib/scoring'
import type { Standing } from '@/lib/stats'
import Pawn from './Pawn'
import PlaceBadge from './PlaceBadge'

const COLUMN_ORDER = [1, 0, 2, 3]
const BLOCK_HEIGHT = [124, 98, 78, 60]

/** Four-step wooden podium: 2nd, 1st, 3rd, 4th from left to right. */
export default function Podium({ standings, hasGames }: { standings: Standing[]; hasGames: boolean }) {
  return (
    <div className="pt-9">
      <div className="flex items-end gap-1.5 px-1">
        {COLUMN_ORDER.map((rank) => {
          const s = standings[rank]
          const t = TOKENS[s.player.id]
          return (
            <div key={s.player.id} className="flex min-w-0 flex-1 flex-col items-center">
              <div className="animate-rise" style={{ animationDelay: `${260 + rank * 90}ms` }}>
                <Pawn color={s.player.id} size={rank === 0 ? 58 : 46} crown={rank === 0 && hasGames} label={s.player.name} />
              </div>
              <p className="mt-1 w-full truncate text-center text-[13px] font-extrabold">{s.player.name}</p>
              <p className="font-display text-[22px] leading-none" style={{ color: t.text }}>
                {s.points}
                <span className="ml-0.5 font-sans text-[11px] font-extrabold text-ink-soft">pts</span>
              </p>
              <div
                className="relative mt-4 w-full origin-bottom animate-grow-up rounded-t-2xl border-2 border-b-0 border-ink"
                style={{
                  height: BLOCK_HEIGHT[rank],
                  background: `linear-gradient(180deg, ${t.light} 0 9px, ${t.base} 9px calc(100% - 10px), ${t.dark} calc(100% - 10px))`,
                  animationDelay: `${rank * 70}ms`,
                }}
              >
                <span className="absolute -top-[15px] left-1/2 -translate-x-1/2">
                  <PlaceBadge index={rank} size={28} />
                </span>
                <span className="absolute inset-x-0 top-[17px] text-center font-display text-[28px] leading-none" style={{ color: t.onBase }}>
                  {rank + 1}
                </span>
              </div>
            </div>
          )
        })}
      </div>
      <div className="h-4 rounded-b-xl border-2 border-ink bg-[#A2683A] shadow-[0_4px_0_0_var(--color-edge)]" aria-hidden="true">
        <div className="mx-3 mt-[3px] h-[3px] rounded-full bg-white/25" />
      </div>
    </div>
  )
}
