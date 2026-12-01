import { Swords } from 'lucide-react'
import { TOKENS } from '@/lib/scoring'
import type { Rivalry } from '@/lib/stats'
import Pawn from './Pawn'

/** Head-to-head finishes: headline for the closest pair, tug-of-war bars for all six pairs. */
export default function RivalryCard({ rivalries, gamesCount }: { rivalries: Rivalry[]; gamesCount: number }) {
  const fiercest = rivalries[0]
  return (
    <div className="tile p-4">
      {gamesCount > 0 ? (
        <div className="flex items-center gap-2">
          <div className="flex min-w-0 flex-1 flex-col items-center">
            <Pawn color={fiercest.a.id} size={44} />
            <p className="mt-1 w-full truncate text-center text-[14px] font-black">{fiercest.a.name}</p>
          </div>
          <div className="flex shrink-0 flex-col items-center">
            <span className="inline-flex items-center gap-1 rounded-full bg-ink px-2.5 py-1 text-[10px] font-black tracking-[0.12em] text-ivory uppercase">
              <Swords size={12} strokeWidth={2.8} /> Fiercest rivalry
            </span>
            <p className="mt-1.5 font-display text-[38px] leading-none">
              <span style={{ color: TOKENS[fiercest.a.id].text }}>{fiercest.aAhead}</span>
              <span className="mx-1.5 text-ink/30">–</span>
              <span style={{ color: TOKENS[fiercest.b.id].text }}>{fiercest.bAhead}</span>
            </p>
            <p className="mt-1 text-[11px] font-bold text-ink-soft">games finished ahead</p>
          </div>
          <div className="flex min-w-0 flex-1 flex-col items-center">
            <Pawn color={fiercest.b.id} size={44} />
            <p className="mt-1 w-full truncate text-center text-[14px] font-black">{fiercest.b.name}</p>
          </div>
        </div>
      ) : (
        <p className="text-[14px] font-semibold text-ink-soft">Rivalries appear after the first game. Every finish counts head-to-head.</p>
      )}

      <ul className="mt-4 space-y-3">
        {rivalries.map((r) => {
          const total = r.aAhead + r.bAhead
          const pctA = total ? (r.aAhead / total) * 100 : 50
          const ta = TOKENS[r.a.id]
          const tb = TOKENS[r.b.id]
          return (
            <li key={`${r.a.id}-${r.b.id}`}>
              <div className="flex items-center justify-between gap-2 text-[12px] font-extrabold">
                <span className="truncate" style={{ color: ta.text }}>
                  {r.a.name} <span className="font-display text-[14px]">{r.aAhead}</span>
                </span>
                <span className="truncate text-right" style={{ color: tb.text }}>
                  <span className="font-display text-[14px]">{r.bAhead}</span> {r.b.name}
                </span>
              </div>
              <div className="mt-1 flex h-3.5 overflow-hidden rounded-full border-2 border-ink bg-ink/10">
                <div className="h-full transition-[width] duration-700" style={{ width: `${pctA}%`, background: total ? ta.base : 'var(--color-line)' }} />
                <div className="h-full w-[2px] shrink-0 bg-ink" />
                <div className="h-full flex-1" style={{ background: total ? tb.base : 'var(--color-line)' }} />
              </div>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
