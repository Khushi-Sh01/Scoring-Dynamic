import type { GameRecord, Player, PlayerId } from '@/data/types'
import { addDays, weekDays, weekStartKey } from './dates'
import { POINTS } from './scoring'

export interface Standing {
  player: Player
  points: number
  games: number
  wins: number
  /** Count of 1st, 2nd, 3rd and 4th place finishes. */
  places: [number, number, number, number]
  avg: number
}

export const sortGames = (games: GameRecord[]) =>
  [...games].sort((a, b) => (a.date === b.date ? a.createdAt - b.createdAt : a.date < b.date ? -1 : 1))

export const gamesInWeek = (games: GameRecord[], weekKey: string) => games.filter((g) => weekStartKey(g.date) === weekKey)

export const pointsFor = (game: GameRecord, id: PlayerId) => POINTS[game.placements.indexOf(id)] ?? 0

export function computeStandings(players: Player[], games: GameRecord[]): Standing[] {
  const rows = players.map<Standing>((player) => ({ player, points: 0, games: 0, wins: 0, places: [0, 0, 0, 0], avg: 0 }))
  for (const game of games) {
    game.placements.forEach((id, index) => {
      const row = rows.find((r) => r.player.id === id)
      if (!row) return
      row.points += POINTS[index]
      row.games += 1
      row.places[index] += 1
    })
  }
  for (const row of rows) {
    row.wins = row.places[0]
    row.avg = row.games ? row.points / row.games : 0
  }
  // Ties break on wins, then 2nd places, then 3rd places, then seat order.
  return rows.sort(
    (a, b) =>
      b.points - a.points ||
      b.wins - a.wins ||
      b.places[1] - a.places[1] ||
      b.places[2] - a.places[2] ||
      players.indexOf(a.player) - players.indexOf(b.player),
  )
}

/** Every week that has games, plus the current week, newest first. */
export function listWeeks(games: GameRecord[], currentWeekKey: string): string[] {
  const weeks = new Set(games.map((g) => weekStartKey(g.date)))
  weeks.add(currentWeekKey)
  return [...weeks].sort().reverse()
}

export interface HallEntry {
  weekKey: string
  champion: Standing
  gamesCount: number
}

/** Champions of completed weeks (newest first) and title counts per player. */
export function computeHallOfFame(players: Player[], games: GameRecord[], currentWeekKey: string) {
  const entries: HallEntry[] = []
  for (const weekKey of listWeeks(games, currentWeekKey)) {
    if (weekKey >= currentWeekKey) continue
    const weekGames = gamesInWeek(games, weekKey)
    if (!weekGames.length) continue
    entries.push({ weekKey, champion: computeStandings(players, weekGames)[0], gamesCount: weekGames.length })
  }
  const titles = Object.fromEntries(players.map((p) => [p.id, 0])) as Record<PlayerId, number>
  entries.forEach((e) => (titles[e.champion.player.id] += 1))
  return { entries, titles }
}

export type BadgeId = 'forties' | 'consistency' | 'comeback' | 'spoon'

export interface Badge {
  id: BadgeId
  title: string
  description: string
  holder: Player | null
  stat: string
}

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`

function pickBest<T>(items: T[], score: (item: T) => number, isEligible: (item: T) => boolean = () => true): T | null {
  let best: T | null = null
  let bestScore = -Infinity
  for (const item of items) {
    if (!isEligible(item)) continue
    const s = score(item)
    if (s > bestScore) {
      best = item
      bestScore = s
    }
  }
  return best
}

export function computeBadges(players: Player[], games: GameRecord[]): Badge[] {
  const standings = computeStandings(players, games)
  const ordered = sortGames(games)

  const forties = pickBest(standings, (s) => s.wins * 1000 + s.points, (s) => s.wins > 0)

  const spread = new Map<PlayerId, number>()
  for (const s of standings) {
    const scores = ordered.map((g) => pointsFor(g, s.player.id))
    const mean = scores.reduce((a, b) => a + b, 0) / (scores.length || 1)
    const variance = scores.reduce((a, b) => a + (b - mean) ** 2, 0) / (scores.length || 1)
    spread.set(s.player.id, Math.sqrt(variance))
  }
  const consistency = pickBest(
    standings,
    (s) => -spread.get(s.player.id)! * 1000 + s.avg,
    () => ordered.length >= 2,
  )

  // Places climbed in the very next game after finishing 3rd or 4th.
  const climbs = new Map<PlayerId, number>(players.map((p) => [p.id, 0]))
  for (let i = 1; i < ordered.length; i++) {
    for (const p of players) {
      const before = ordered[i - 1].placements.indexOf(p.id)
      const now = ordered[i].placements.indexOf(p.id)
      if (before >= 2 && now < before) climbs.set(p.id, climbs.get(p.id)! + (before - now))
    }
  }
  const comeback = pickBest(standings, (s) => climbs.get(s.player.id)! * 1000 + s.points, (s) => climbs.get(s.player.id)! > 0)

  const spoon = pickBest(standings, (s) => s.places[3] * 1000 - s.points, (s) => s.places[3] > 0)

  return [
    {
      id: 'forties',
      title: forties ? `${forties.player.honorific} of 40s` : 'Ruler of 40s',
      description: 'Most 1st-place crowns',
      holder: forties?.player ?? null,
      stat: forties ? plural(forties.wins, 'win') : 'No crowns yet',
    },
    {
      id: 'consistency',
      title: 'Consistency Champ',
      description: 'Smallest swing between games',
      holder: consistency?.player ?? null,
      stat: consistency ? `±${spread.get(consistency.player.id)!.toFixed(1)} pts` : 'Needs 2+ games',
    },
    {
      id: 'comeback',
      title: 'Comeback Kid',
      description: 'Biggest climbs after a rough game',
      holder: comeback?.player ?? null,
      stat: comeback ? `+${plural(climbs.get(comeback.player.id)!, 'place')}` : 'No comebacks yet',
    },
    {
      id: 'spoon',
      title: 'Wooden Spoon Survivor',
      description: 'Most 4th places, still smiling',
      holder: spoon?.player ?? null,
      stat: spoon ? plural(spoon.places[3], 'spoon') : 'Spoon unclaimed',
    },
  ]
}

export interface Rivalry {
  a: Player
  b: Player
  aAhead: number
  bAhead: number
}

/** Head-to-head finishes for every pair, closest contest first. */
export function computeRivalries(players: Player[], games: GameRecord[]): Rivalry[] {
  const pairs: Rivalry[] = []
  for (let i = 0; i < players.length; i++) {
    for (let j = i + 1; j < players.length; j++) {
      const a = players[i]
      const b = players[j]
      let aAhead = 0
      for (const g of games) if (g.placements.indexOf(a.id) < g.placements.indexOf(b.id)) aAhead++
      pairs.push({ a, b, aAhead, bAhead: games.length - aAhead })
    }
  }
  return pairs.sort((x, y) => Math.abs(x.aAhead - x.bAhead) - Math.abs(y.aAhead - y.bAhead))
}

export function longestWinStreak(players: Player[], games: GameRecord[]) {
  let best: { player: Player; length: number } | null = null
  let streakId: PlayerId | null = null
  let streakLength = 0
  for (const game of sortGames(games)) {
    const winner = game.placements[0]
    streakLength = streakId === winner ? streakLength + 1 : 1
    streakId = winner
    if (!best || streakLength > best.length) {
      best = { player: players.find((p) => p.id === winner)!, length: streakLength }
    }
  }
  return best
}

export function dayResults(players: Player[], games: GameRecord[], date: string) {
  const dayGames = sortGames(games.filter((g) => g.date === date))
  return { games: dayGames, standings: computeStandings(players, dayGames) }
}

export interface Streak {
  player: Player
  length: number
}

/** Who is currently on a run: consecutive game wins, and consecutive game nights as daily champion. */
export function computeStreaks(players: Player[], games: GameRecord[]) {
  const ordered = sortGames(games)
  const find = (id: PlayerId) => players.find((p) => p.id === id)!

  let gameStreak: Streak | null = null
  if (ordered.length) {
    const winner = ordered[ordered.length - 1].placements[0]
    let length = 0
    for (let i = ordered.length - 1; i >= 0 && ordered[i].placements[0] === winner; i--) length++
    gameStreak = { player: find(winner), length }
  }

  const nights = [...new Set(ordered.map((g) => g.date))]
  const nightChampion = (date: string) => computeStandings(players, ordered.filter((g) => g.date === date))[0].player.id
  let nightStreak: Streak | null = null
  if (nights.length) {
    const champ = nightChampion(nights[nights.length - 1])
    let length = 0
    for (let i = nights.length - 1; i >= 0 && nightChampion(nights[i]) === champ; i--) length++
    nightStreak = { player: find(champ), length }
  }

  return { gameStreak, nightStreak, record: longestWinStreak(players, games) }
}

export interface RaceSeries {
  days: string[]
  /** Last day index to draw (today for the current week, Sunday for past weeks). */
  lastIndex: number
  lines: { player: Player; values: number[] }[]
  max: number
}

/** Cumulative points after each of the 7 nights in a week. */
export function computeRace(players: Player[], games: GameRecord[], weekKey: string, today: string): RaceSeries {
  const days = weekDays(weekKey)
  const weekGames = gamesInWeek(games, weekKey)
  const lastIndex = today < addDays(weekKey, 6) ? Math.max(0, days.indexOf(today)) : 6
  const lines = players.map((player) => {
    let running = 0
    const values = days.map((day) => {
      for (const g of weekGames) if (g.date === day) running += pointsFor(g, player.id)
      return running
    })
    return { player, values }
  })
  const max = Math.max(40, ...lines.map((l) => l.values[lastIndex]))
  return { days, lastIndex, lines, max }
}
