import type { GameRecord } from '@/data/types'
import { formatWeekRange } from './dates'
import { PLACES } from './scoring'
import { sortGames, type Badge, type Standing } from './stats'

interface ShareInput {
  weekKey: string
  isCurrentWeek: boolean
  standings: Standing[]
  games: GameRecord[]
  badges: Badge[]
}

/** WhatsApp-flavoured plain text (*bold*, _italic_) that also reads well in any chat app. */
export function buildShareText({ weekKey, isCurrentWeek, standings, games, badges }: ShareInput): string {
  const lines: string[] = []
  lines.push('*LUDO NIGHT · Family Scoreboard*')
  lines.push(`_${formatWeekRange(weekKey)} · ${games.length} game${games.length === 1 ? '' : 's'} played_`)
  lines.push('')

  if (!games.length) {
    lines.push('No games logged yet. The crown is up for grabs!')
    return lines.join('\n')
  }

  const leader = standings[0]
  lines.push(`${isCurrentWeek ? '★ Leading the week' : '★ Weekly Champion'}: *${leader.player.name}* (${leader.points} pts)`)
  lines.push('')

  standings.forEach((s, i) => {
    lines.push(`*${PLACES[i].label}  ${s.player.name}* — ${s.points} pts`)
    lines.push(`      ${s.games} game${s.games === 1 ? '' : 's'} · ${s.wins} win${s.wins === 1 ? '' : 's'} · avg ${s.avg.toFixed(1)}`)
  })

  const earned = badges.filter((b) => b.holder)
  if (earned.length) {
    lines.push('')
    lines.push('*Family Ludo Lore*')
    earned.forEach((b) => lines.push(`• ${b.title}: ${b.holder!.name} (${b.stat})`))
  }

  const latestNote = sortGames(games)
    .reverse()
    .find((g) => g.note.trim())
  if (latestNote) {
    lines.push('')
    lines.push(`_Latest from the board: "${latestNote.note.trim()}"_`)
  }

  return lines.join('\n')
}
