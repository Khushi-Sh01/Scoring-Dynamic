import { ListOrdered, Moon, Share2, Sun, Trophy } from 'lucide-react'
import ChampionBanner from '@/components/ChampionBanner'
import HallOfFame from '@/components/HallOfFame'
import Podium from '@/components/Podium'
import ScreenHeader, { SectionTitle } from '@/components/ScreenHeader'
import StandingCard from '@/components/StandingCard'
import WeekPicker from '@/components/WeekPicker'
import type { GameRecord, Player, PlayerId } from '@/data/types'
import { weekDays } from '@/lib/dates'
import type { HallEntry, Standing } from '@/lib/stats'

interface BoardScreenProps {
  players: Player[]
  standings: Standing[]
  weekGames: GameRecord[]
  hasAnyGames: boolean
  weekKey: string
  currentWeek: string
  today: string
  weeks: string[]
  hall: { entries: HallEntry[]; titles: Record<PlayerId, number> }
  onWeekChange: (weekKey: string) => void
  onShare: () => void
  isDark: boolean
  onToggleTheme: () => void
  onLog: () => void
  onLoadSample: () => void
}

export default function BoardScreen(props: BoardScreenProps) {
  const { players, standings, weekGames, hasAnyGames, weekKey, currentWeek, today, weeks, hall } = props
  const isCurrentWeek = weekKey === currentWeek
  const hasGames = weekGames.length > 0
  const nightsLeft = isCurrentWeek ? 7 - Math.max(0, weekDays(weekKey).indexOf(today)) : 0

  return (
    <>
      <ScreenHeader
        kicker="Family Scorekeeper"
        title="Ludo Night"
        action={
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={props.onToggleTheme}
              aria-label={props.isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              className="tile press flex h-12 w-12 items-center justify-center rounded-full"
            >
              {props.isDark ? <Sun size={20} strokeWidth={2.6} className="text-gold" /> : <Moon size={20} strokeWidth={2.6} />}
            </button>
            <button
              type="button"
              onClick={props.onShare}
              aria-label="Share weekly summary"
              className="tile press flex h-12 w-12 items-center justify-center rounded-full bg-ludo-green text-white"
            >
              <Share2 size={20} strokeWidth={2.6} />
            </button>
          </div>
        }
      />

      <WeekPicker weeks={weeks} value={weekKey} currentWeek={currentWeek} onChange={props.onWeekChange} />

      <div className="mt-4">
        <ChampionBanner
          leader={hasGames ? standings[0] : null}
          isCurrentWeek={isCurrentWeek}
          nightsLeft={nightsLeft}
          gamesCount={weekGames.length}
          players={players}
          hasAnyGames={hasAnyGames}
          onLog={props.onLog}
          onLoadSample={props.onLoadSample}
        />
      </div>

      <SectionTitle icon={<Trophy size={20} strokeWidth={2.6} className="text-ludo-red" />} title="Live Podium" />
      <Podium key={weekKey} standings={standings} hasGames={hasGames} />

      <SectionTitle
        icon={<ListOrdered size={20} strokeWidth={2.6} className="text-ludo-blue" />}
        title="Weekly Tally"
        aside={<span className="text-[12px] font-extrabold text-ink-soft">40 · 30 · 20 · 10</span>}
      />
      <ol key={`${weekKey}-list`} className="space-y-3">
        {standings.map((s, i) => (
          <StandingCard key={s.player.id} standing={s} rank={i} leaderPoints={standings[0].points} />
        ))}
      </ol>

      <SectionTitle icon={<Trophy size={20} strokeWidth={2.6} className="text-gold" />} title="Hall of Fame" />
      <HallOfFame players={players} entries={hall.entries} titles={hall.titles} onSelectWeek={props.onWeekChange} />
    </>
  )
}
