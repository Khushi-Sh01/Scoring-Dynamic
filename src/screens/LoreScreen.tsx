import { useState } from 'react'
import { Award, Flame, Swords, TrendingUp } from 'lucide-react'
import BadgeCard from '@/components/BadgeCard'
import Pawn from '@/components/Pawn'
import RaceChart from '@/components/RaceChart'
import RivalryCard from '@/components/RivalryCard'
import ScreenHeader, { SectionTitle } from '@/components/ScreenHeader'
import WeekPicker from '@/components/WeekPicker'
import type { GameRecord, Player } from '@/data/types'
import { weekTitle } from '@/lib/dates'
import { computeBadges, computeRace, computeRivalries, longestWinStreak } from '@/lib/stats'

interface LoreScreenProps {
  players: Player[]
  allGames: GameRecord[]
  weekGames: GameRecord[]
  weekKey: string
  currentWeek: string
  today: string
  weeks: string[]
  onWeekChange: (weekKey: string) => void
}

export default function LoreScreen({ players, allGames, weekGames, weekKey, currentWeek, today, weeks, onWeekChange }: LoreScreenProps) {
  const [scope, setScope] = useState<'week' | 'all'>('week')
  const games = scope === 'week' ? weekGames : allGames
  const badges = computeBadges(players, games)
  const rivalries = computeRivalries(players, games)
  const streak = longestWinStreak(players, games)
  const race = computeRace(players, allGames, weekKey, today)
  const nights = new Set(games.map((g) => g.date)).size
  const isCurrentWeek = weekKey === currentWeek

  const facts = [
    { label: 'Games', value: String(games.length) },
    { label: 'Nights', value: String(nights) },
    { label: 'Hot streak', value: streak ? `×${streak.length}` : '–', pawn: streak?.player },
  ]

  return (
    <>
      <ScreenHeader kicker="Stats & rivalries" title="Family Ludo Lore" />
      <WeekPicker weeks={weeks} value={weekKey} currentWeek={currentWeek} onChange={onWeekChange} />

      <SectionTitle icon={<TrendingUp size={20} strokeWidth={2.6} className="text-ludo-green" />} title="The Weekly Race" />
      <div className="tile p-3.5 pt-4">
        <p className="mb-1 px-1 text-[13px] font-bold text-ink-soft">Cumulative points after each night</p>
        <RaceChart key={weekKey} race={race} isCurrentWeek={isCurrentWeek} />
      </div>

      <div className="mt-7 flex rounded-2xl border-2 border-ink bg-paper p-1" role="tablist" aria-label="Stats range">
        {(['week', 'all'] as const).map((value) => (
          <button
            key={value}
            type="button"
            role="tab"
            aria-selected={scope === value}
            onClick={() => setScope(value)}
            className={`min-h-11 flex-1 truncate rounded-xl px-2 text-[14px] font-extrabold transition-colors ${scope === value ? 'bg-ink text-ivory' : 'text-ink-soft'}`}
          >
            {value === 'week' ? weekTitle(weekKey, currentWeek) : 'All time'}
          </button>
        ))}
      </div>

      <div className="mt-3 grid grid-cols-3 gap-2">
        {facts.map((f) => (
          <div key={f.label} className="tile flex flex-col items-center rounded-2xl px-2 py-2.5">
            <span className="text-[10px] font-black tracking-[0.12em] text-ink-soft uppercase">{f.label}</span>
            <span className="mt-0.5 flex items-center gap-1 font-display text-[24px] leading-none">
              {f.pawn && <Pawn color={f.pawn.id} size={16} />}
              {f.value}
            </span>
          </div>
        ))}
      </div>

      <SectionTitle icon={<Award size={20} strokeWidth={2.6} className="text-ludo-yellow" />} title="Badges" />
      <ul key={`${scope}-${weekKey}`} className="grid grid-cols-2 gap-3">
        {badges.map((badge, i) => (
          <BadgeCard key={badge.id} badge={badge} index={i} />
        ))}
      </ul>

      <SectionTitle icon={<Swords size={20} strokeWidth={2.6} className="text-ludo-red" />} title="Rivalries" />
      <RivalryCard rivalries={rivalries} gamesCount={games.length} />

      {streak && streak.length > 1 && (
        <p className="mt-4 flex items-center justify-center gap-1.5 text-center text-[13px] font-bold text-ink-soft">
          <Flame size={15} className="text-ludo-red" /> {streak.player.name} holds the longest win streak: {streak.length} in a row
        </p>
      )}
    </>
  )
}
