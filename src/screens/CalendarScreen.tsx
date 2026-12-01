import { useMemo, useState, type ReactNode } from 'react'
import { ChevronLeft, ChevronRight, Crown, Dices, Flame, Moon, Trophy } from 'lucide-react'
import GameCard from '@/components/GameCard'
import Pawn from '@/components/Pawn'
import ScreenHeader, { SectionTitle } from '@/components/ScreenHeader'
import type { GameRecord, Player } from '@/data/types'
import {
  addDays,
  addMonths,
  dayOfMonth,
  formatDateLong,
  formatDateShort,
  formatMonth,
  formatWeekRange,
  monthEndKey,
  monthStartKey,
  weekStartKey,
} from '@/lib/dates'
import { TOKENS } from '@/lib/scoring'
import { computeStandings, computeStreaks, dayResults, gamesInWeek, type Streak } from '@/lib/stats'

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

interface CalendarScreenProps {
  players: Player[]
  games: GameRecord[]
  today: string
  onDelete: (game: GameRecord) => void
  onLogForDate: (date: string) => void
}

function StreakTile({ icon, label, streak, unit }: { icon: ReactNode; label: string; streak: Streak | null; unit: string }) {
  return (
    <div className="tile flex min-w-0 flex-col rounded-2xl p-3">
      <span className="flex items-center gap-1 text-[10px] font-black tracking-[0.12em] text-ink-soft uppercase">
        {icon} {label}
      </span>
      {streak ? (
        <div className="mt-1.5 flex items-center gap-2">
          <Pawn color={streak.player.id} size={22} />
          <span className="min-w-0">
            <span className="block truncate text-[14px] font-black">{streak.player.name}</span>
            <span className="block text-[12px] font-extrabold" style={{ color: TOKENS[streak.player.id].text }}>
              {streak.length} {unit}
              {streak.length === 1 ? '' : 's'}
            </span>
          </span>
        </div>
      ) : (
        <span className="mt-1.5 text-[13px] font-bold text-ink-soft">No games yet</span>
      )}
    </div>
  )
}

export default function CalendarScreen({ players, games, today, onDelete, onLogForDate }: CalendarScreenProps) {
  const [month, setMonth] = useState(() => monthStartKey(today))
  const [selected, setSelected] = useState(today)
  const currentWeek = weekStartKey(today)

  const byDate = useMemo(() => {
    const map = new Map<string, GameRecord[]>()
    for (const g of games) map.set(g.date, [...(map.get(g.date) ?? []), g])
    return map
  }, [games])
  const streaks = useMemo(() => computeStreaks(players, games), [players, games])

  const weekRows: string[] = []
  for (let w = weekStartKey(month); w <= weekStartKey(monthEndKey(month)); w = addDays(w, 7)) weekRows.push(w)

  const day = dayResults(players, games, selected)
  const dayChamp = day.games.length ? day.standings[0] : null
  const selectedWeek = weekStartKey(selected)
  const weekGames = gamesInWeek(games, selectedWeek)
  const weekLeader = weekGames.length ? computeStandings(players, weekGames)[0] : null
  const hot = streaks.gameStreak

  const pickDay = (date: string) => {
    setSelected(date)
    if (monthStartKey(date) !== month) setMonth(monthStartKey(date))
  }

  return (
    <>
      <ScreenHeader kicker="Daily & weekly winners" title="Calendar" />

      {/* Streaks */}
      <div
        className="relative overflow-hidden rounded-[24px] border-2 border-ink bg-night p-4 text-cream"
        style={{ boxShadow: `0 4px 0 0 ${hot ? TOKENS[hot.player.id].dark : 'var(--color-edge)'}` }}
      >
        {hot && <div className="absolute -top-10 -right-6 h-40 w-40 rounded-full opacity-50 blur-2xl" style={{ background: TOKENS[hot.player.id].base }} aria-hidden="true" />}
        <div className="relative flex items-center gap-3">
          <div className="min-w-0 flex-1">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-ludo-red px-2.5 py-1 text-[11px] font-black tracking-[0.12em] text-white uppercase">
              <Flame size={13} strokeWidth={2.8} /> Winning streak
            </span>
            {hot ? (
              <>
                <p className="mt-2.5 truncate font-display text-[30px] leading-none" style={{ color: TOKENS[hot.player.id].light }}>
                  {hot.player.name}
                </p>
                <p className="mt-1.5 text-[14px] font-extrabold text-cream/85">
                  {hot.length > 1 ? `Won the last ${hot.length} games in a row` : 'Won the latest game. Can they make it two?'}
                </p>
              </>
            ) : (
              <p className="mt-2.5 font-display text-[24px] leading-tight">No streaks yet. Log a game to start one!</p>
            )}
          </div>
          {hot && (
            <div className="relative shrink-0 pt-5">
              <Pawn color={hot.player.id} size={58} crown={hot.length > 1} />
              {hot.length > 1 && (
                <span className="absolute -right-1 bottom-1 rounded-full border-2 border-ink bg-gold px-1.5 font-display text-[15px] text-ink">×{hot.length}</span>
              )}
            </div>
          )}
        </div>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <StreakTile icon={<Moon size={12} strokeWidth={2.8} />} label="Nightly streak" streak={streaks.nightStreak} unit="night" />
        <StreakTile icon={<Trophy size={12} strokeWidth={2.8} />} label="All-time record" streak={streaks.record} unit="win" />
      </div>

      {/* Month grid */}
      <div className="tile mt-5 p-3">
        <div className="flex items-center gap-2 pb-3">
          <button
            type="button"
            onClick={() => setMonth(addMonths(month, -1))}
            aria-label="Previous month"
            className="flex h-11 w-11 items-center justify-center rounded-xl border-2 border-ink bg-paper active:translate-y-px"
          >
            <ChevronLeft size={20} strokeWidth={2.6} />
          </button>
          <p className="flex-1 text-center font-display text-[21px]">{formatMonth(month)}</p>
          <button
            type="button"
            onClick={() => setMonth(addMonths(month, 1))}
            aria-label="Next month"
            className="flex h-11 w-11 items-center justify-center rounded-xl border-2 border-ink bg-paper active:translate-y-px"
          >
            <ChevronRight size={20} strokeWidth={2.6} />
          </button>
        </div>

        <div className="grid grid-cols-[repeat(7,minmax(0,1fr))_38px] gap-1">
          {WEEKDAYS.map((d) => (
            <span key={d} className="pb-1 text-center text-[10px] font-black tracking-wider text-ink-soft uppercase">
              {d.slice(0, 2)}
            </span>
          ))}
          <span className="flex justify-center pb-1 text-gold" title="Weekly champion">
            <Crown size={13} strokeWidth={2.8} fill="#FFF1C2" />
          </span>

          {weekRows.map((week) => {
            const wGames = gamesInWeek(games, week)
            const leader = wGames.length ? computeStandings(players, wGames)[0] : null
            const complete = week < currentWeek
            return [
              ...Array.from({ length: 7 }, (_, i) => {
                const date = addDays(week, i)
                const dayGames = byDate.get(date) ?? []
                const winner = dayGames.length ? computeStandings(players, dayGames)[0].player : null
                const inMonth = monthStartKey(date) === month
                const isFuture = date > today
                const isSelected = date === selected
                const isToday = date === today
                return (
                  <button
                    key={date}
                    type="button"
                    onClick={() => pickDay(date)}
                    aria-label={`${formatDateLong(date)}${winner ? `, won by ${winner.name}` : ''}${dayGames.length ? `, ${dayGames.length} games` : ''}`}
                    aria-pressed={isSelected}
                    className={`relative flex min-h-[54px] flex-col items-center rounded-xl border-2 pt-1 transition-transform active:scale-95 ${
                      isSelected ? 'border-ink shadow-[0_2px_0_0_var(--color-edge)]' : isToday ? 'border-ludo-blue' : 'border-transparent'
                    } ${inMonth ? '' : 'opacity-35'}`}
                    style={{ background: winner ? TOKENS[winner.id].tint : inMonth && !isFuture ? 'var(--color-paper)' : 'transparent' }}
                  >
                    <span className={`text-[12px] leading-none font-extrabold ${isFuture ? 'text-ink-soft/50' : isToday ? 'text-ludo-blue' : ''}`}>
                      {dayOfMonth(date)}
                    </span>
                    {winner && <Pawn color={winner.id} size={17} className="mt-0.5" />}
                    {dayGames.length > 1 && <span className="absolute right-0.5 bottom-0 text-[9px] font-black text-ink-soft">×{dayGames.length}</span>}
                  </button>
                )
              }),
              <div
                key={`${week}-champ`}
                className="flex min-h-[54px] flex-col items-center justify-center rounded-xl bg-gold-soft/80"
                aria-label={leader ? `Week of ${formatWeekRange(week)}: ${complete ? 'champion' : 'leader'} ${leader.player.name}` : undefined}
              >
                {leader ? (
                  <>
                    <span className={complete ? 'pt-2' : ''}>
                      <Pawn color={leader.player.id} size={17} crown={complete} />
                    </span>
                    <span className="text-[9px] leading-tight font-black">{leader.points}</span>
                  </>
                ) : (
                  <span className="text-[12px] font-black text-ink/20">–</span>
                )}
              </div>,
            ]
          })}
        </div>
        <p className="mt-3 text-center text-[11px] font-bold text-ink-soft">Pawn = winner of the day · Crown column = weekly champion</p>
      </div>

      {/* Selected day */}
      <SectionTitle
        title={formatDateLong(selected)}
        aside={selected === today ? <span className="rounded-full border-2 border-ink bg-paper px-2.5 py-0.5 text-[12px] font-extrabold">Today</span> : undefined}
      />

      {dayChamp ? (
        <div className="tile p-4" style={{ background: TOKENS[dayChamp.player.id].tint }}>
          <div className="flex items-center gap-3">
            <span className="pt-4">
              <Pawn color={dayChamp.player.id} size={44} crown />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[10px] font-black tracking-[0.12em] text-ink-soft uppercase">Winner of the day</p>
              <p className="truncate font-display text-[26px] leading-tight">{dayChamp.player.name}</p>
              <p className="text-[13px] font-extrabold" style={{ color: TOKENS[dayChamp.player.id].text }}>
                {dayChamp.points} pts · {day.games.length} game{day.games.length === 1 ? '' : 's'}
              </p>
            </div>
          </div>
          <ol className="mt-3 grid grid-cols-4 gap-1.5">
            {day.standings.map((s, i) => (
              <li key={s.player.id} className="flex min-w-0 flex-col items-center rounded-xl bg-paper/80 px-1 py-1.5">
                <span className="text-[10px] font-black text-ink-soft">#{i + 1}</span>
                <span className="w-full truncate text-center text-[12px] font-extrabold">{s.player.name}</span>
                <span className="font-display text-[16px] leading-none">{s.points}</span>
              </li>
            ))}
          </ol>
        </div>
      ) : (
        <p className="tile px-4 py-4 text-[14px] font-semibold text-ink-soft">
          {selected > today ? "This day hasn't happened yet." : 'No games logged on this day.'}
        </p>
      )}

      {selected <= today && (
        <button
          type="button"
          onClick={() => onLogForDate(selected)}
          className="tile press mt-3 flex min-h-13 w-full items-center justify-center gap-2 rounded-2xl bg-ludo-blue px-4 py-3 font-extrabold text-white"
        >
          <Dices size={19} strokeWidth={2.5} /> Log a game for {selected === today ? 'tonight' : formatDateShort(selected)}
        </button>
      )}

      {day.games.length > 0 && (
        <ul className="mt-4 space-y-3">
          {day.games
            .map((game, i) => ({ game, number: i + 1 }))
            .reverse()
            .map(({ game, number }) => (
              <GameCard key={game.id} game={game} number={number} players={players} onDelete={onDelete} />
            ))}
        </ul>
      )}

      <p className="mt-5 flex items-center justify-center gap-1.5 text-center text-[13px] font-bold text-ink-soft">
        <Crown size={14} strokeWidth={2.6} className="text-gold" />
        {weekLeader
          ? `Week of ${formatWeekRange(selectedWeek)}: ${weekLeader.player.name} ${selectedWeek < currentWeek ? 'won' : 'leads'} with ${weekLeader.points} pts`
          : `Week of ${formatWeekRange(selectedWeek)}: no games yet`}
      </p>
    </>
  )
}
