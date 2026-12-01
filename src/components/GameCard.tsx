import { useEffect, useState } from 'react'
import { Sparkles, Trash2 } from 'lucide-react'
import type { GameRecord, Player } from '@/data/types'
import { PLACES, TOKENS } from '@/lib/scoring'
import Pawn from './Pawn'

export default function GameCard({ game, number, players, onDelete }: { game: GameRecord; number: number; players: Player[]; onDelete: (game: GameRecord) => void }) {
  const [confirming, setConfirming] = useState(false)
  const nameOf = (id: string) => players.find((p) => p.id === id)?.name ?? id

  useEffect(() => {
    if (!confirming) return
    const timer = window.setTimeout(() => setConfirming(false), 3500)
    return () => window.clearTimeout(timer)
  }, [confirming])

  return (
    <li className="tile animate-rise p-3.5">
      <div className="flex items-center gap-2">
        <p className="flex-1 font-display text-[18px]">Game {number}</p>
        {confirming ? (
          <div className="flex animate-pop gap-1.5">
            <button type="button" onClick={() => setConfirming(false)} className="min-h-10 rounded-xl px-3 text-[13px] font-extrabold text-ink-soft">
              Keep
            </button>
            <button
              type="button"
              onClick={() => {
                setConfirming(false)
                onDelete(game)
              }}
              className="min-h-10 rounded-xl border-2 border-ink bg-ludo-red px-3 text-[13px] font-extrabold text-white"
            >
              Delete game
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirming(true)}
            aria-label={`Delete game ${number}`}
            className="flex h-10 w-10 items-center justify-center rounded-xl text-ink-soft transition-colors active:bg-ink/5"
          >
            <Trash2 size={18} strokeWidth={2.4} />
          </button>
        )}
      </div>
      <ol className="mt-2 grid grid-cols-4 gap-1.5">
        {game.placements.map((id, i) => {
          const t = TOKENS[id]
          return (
            <li key={id} className="flex min-w-0 flex-col items-center rounded-2xl px-1 pt-4 pb-2" style={{ background: t.tint }}>
              <Pawn color={id} size={28} crown={i === 0} />
              <span className="mt-1 w-full truncate text-center text-[12px] font-extrabold">{nameOf(id)}</span>
              <span className="text-[11px] font-black whitespace-nowrap" style={{ color: t.text }}>
                {PLACES[i].label} +{PLACES[i].points}
              </span>
            </li>
          )
        })}
      </ol>
      {game.note && (
        <p className="mt-3 inline-flex max-w-full items-center gap-1.5 rounded-full border-2 border-ink bg-gold-soft px-3 py-1 text-[13px] font-bold">
          <Sparkles size={14} strokeWidth={2.5} className="shrink-0" />
          <span className="truncate">{game.note}</span>
        </p>
      )}
    </li>
  )
}
