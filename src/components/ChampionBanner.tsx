import { Dices, Sparkles, Trophy } from 'lucide-react'
import type { Player } from '@/data/types'
import { TOKENS } from '@/lib/scoring'
import type { Standing } from '@/lib/stats'
import Pawn from './Pawn'

interface ChampionBannerProps {
  leader: Standing | null
  isCurrentWeek: boolean
  nightsLeft: number
  gamesCount: number
  players: Player[]
  hasAnyGames: boolean
  onLog: () => void
  onLoadSample: () => void
}

/** Hall of Fame banner crowning the weekly champion (or current leader). */
export default function ChampionBanner(props: ChampionBannerProps) {
  const { leader, isCurrentWeek, nightsLeft, gamesCount, players, hasAnyGames, onLog, onLoadSample } = props

  if (!leader) {
    return (
      <section className="tile relative animate-rise overflow-hidden rounded-[28px] p-5">
        <div className="absolute -top-16 -right-16 h-44 w-44 rounded-full bg-gold-soft" aria-hidden="true" />
        <div className="relative">
          <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-gold px-2.5 py-1 text-[11px] font-black tracking-[0.12em] text-ink uppercase">
            <Trophy size={13} strokeWidth={2.8} /> Crown up for grabs
          </span>
          <h2 className="mt-3 font-display text-[30px] leading-[1.05]">
            {isCurrentWeek ? 'Who rules the board this week?' : 'No games this week'}
          </h2>
          <p className="mt-2 max-w-[30ch] text-[15px] font-semibold text-ink-soft">
            {isCurrentWeek
              ? "Log tonight's game to start the race. Weeks run Monday to Sunday."
              : 'Nobody rolled a dice this week. Pick another week above.'}
          </p>
          <div className="mt-4 flex items-end gap-1">
            {players.map((p, i) => (
              <span key={p.id} className="block animate-rise" style={{ animationDelay: `${150 + i * 80}ms` }}>
                <Pawn color={p.id} size={38} />
              </span>
            ))}
          </div>
          {isCurrentWeek && (
            <div className="mt-5 flex flex-col gap-2.5 min-[380px]:flex-row">
              <button
                type="button"
                onClick={onLog}
                className="tile press flex min-h-12 flex-1 items-center justify-center gap-2 rounded-2xl bg-ludo-red px-4 font-extrabold text-white"
              >
                <Dices size={19} strokeWidth={2.5} /> Log tonight's game
              </button>
              {!hasAnyGames && (
                <button
                  type="button"
                  onClick={onLoadSample}
                  className="tile press flex min-h-12 flex-1 items-center justify-center gap-2 rounded-2xl px-4 font-extrabold"
                >
                  <Sparkles size={18} strokeWidth={2.5} /> Try sample weeks
                </button>
              )}
            </div>
          )}
        </div>
      </section>
    )
  }

  const t = TOKENS[leader.player.id]
  const footnote = isCurrentWeek
    ? nightsLeft > 1
      ? `${nightsLeft} nights left to steal the crown`
      : 'Final night of the week. Last chance!'
    : 'Crowned and enshrined in the Hall of Fame'

  return (
    <section
      className="relative animate-rise overflow-hidden rounded-[28px] border-2 border-ink bg-night text-cream"
      style={{ boxShadow: `0 5px 0 0 ${t.dark}` }}
    >
      <div className="absolute -top-12 -right-8 h-56 w-56 rounded-full opacity-55 blur-2xl" style={{ background: t.base }} aria-hidden="true" />
      <div
        className="absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage: 'radial-gradient(circle at 1px 1px, #fff 1.2px, transparent 0)',
          backgroundSize: '14px 14px',
        }}
        aria-hidden="true"
      />
      <div className="pointer-events-none absolute inset-y-0 left-0 w-1/3 animate-glint bg-linear-to-r from-transparent via-white/12 to-transparent" aria-hidden="true" />

      <div className="relative flex items-center gap-2 p-5">
        <div className="min-w-0 flex-1">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-gold px-2.5 py-1 text-[11px] font-black tracking-[0.12em] text-ink uppercase">
            <Trophy size={13} strokeWidth={2.8} /> {isCurrentWeek ? 'Leading the week' : 'Weekly Champion'}
          </span>
          <p className="mt-3 truncate font-display text-[42px] leading-none" style={{ color: t.light }}>
            {leader.player.name}
          </p>
          <p className="mt-2 text-[15px] font-extrabold text-cream/90">
            {leader.points} pts <span className="text-cream/40">·</span> {leader.wins} win{leader.wins === 1 ? '' : 's'}{' '}
            <span className="text-cream/40">·</span> {gamesCount} game{gamesCount === 1 ? '' : 's'}
          </p>
          <p className="mt-3 text-[13px] font-semibold text-cream/60">{footnote}</p>
        </div>
        <div className="relative flex shrink-0 flex-col items-center pt-7 pr-1">
          <Pawn color={leader.player.id} size={80} crown label={`${leader.player.name}'s pawn`} />
          <span className="-mt-2 h-3 w-24 rounded-full border-2 border-ink bg-gold" aria-hidden="true" />
        </div>
      </div>
    </section>
  )
}
