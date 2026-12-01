import { useState } from 'react'
import { ChevronRight, Crown } from 'lucide-react'
import type { Player, PlayerId } from '@/data/types'
import { formatWeekRange } from '@/lib/dates'
import { TOKENS } from '@/lib/scoring'
import type { HallEntry } from '@/lib/stats'
import Pawn from './Pawn'

interface HallOfFameProps {
  players: Player[]
  entries: HallEntry[]
  titles: Record<PlayerId, number>
  onSelectWeek: (weekKey: string) => void
}

export default function HallOfFame({ players, entries, titles, onSelectWeek }: HallOfFameProps) {
  const [showAll, setShowAll] = useState(false)
  const mostTitles = Math.max(0, ...Object.values(titles))
  const visible = showAll ? entries : entries.slice(0, 4)

  return (
    <div className="tile overflow-hidden p-0">
      <div className="grid grid-cols-4 gap-1 border-b-2 border-ink/10 bg-gold-soft/60 px-2 pt-6 pb-3">
        {players.map((p) => (
          <div key={p.id} className="flex min-w-0 flex-col items-center">
            <Pawn color={p.id} size={34} crown={mostTitles > 0 && titles[p.id] === mostTitles} />
            <p className="mt-1 w-full truncate text-center text-[12px] font-extrabold">{p.name}</p>
            <p className="text-[11px] font-black" style={{ color: TOKENS[p.id].text }}>
              {titles[p.id]} crown{titles[p.id] === 1 ? '' : 's'}
            </p>
          </div>
        ))}
      </div>

      {entries.length === 0 ? (
        <p className="px-4 py-4 text-[14px] font-semibold text-ink-soft">
          No crowns awarded yet. The first Weekly Champion is enshrined here once Sunday's games are done.
        </p>
      ) : (
        <ul className="divide-y-2 divide-ink/[0.06]">
          {visible.map((entry) => {
            const champ = entry.champion
            return (
              <li key={entry.weekKey}>
                <button
                  type="button"
                  onClick={() => onSelectWeek(entry.weekKey)}
                  className="flex min-h-16 w-full items-center gap-3 px-4 py-2.5 text-left transition-colors active:bg-ink/5"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 border-ink bg-gold">
                    <Crown size={17} strokeWidth={2.5} fill="#FFF1C2" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-display text-[17px] leading-tight">{champ.player.name}</p>
                    <p className="text-[12px] font-bold text-ink-soft">
                      {formatWeekRange(entry.weekKey)} · {entry.gamesCount} games
                    </p>
                  </div>
                  <Pawn color={champ.player.id} size={24} />
                  <span className="font-display text-[18px]" style={{ color: TOKENS[champ.player.id].text }}>
                    {champ.points}
                  </span>
                  <ChevronRight size={18} className="shrink-0 text-ink-soft" />
                </button>
              </li>
            )
          })}
        </ul>
      )}
      {entries.length > 4 && (
        <button
          type="button"
          onClick={() => setShowAll((v) => !v)}
          className="min-h-12 w-full border-t-2 border-ink/10 text-[14px] font-extrabold text-ink-soft"
        >
          {showAll ? 'Show fewer weeks' : `Show all ${entries.length} weeks`}
        </button>
      )}
    </div>
  )
}
