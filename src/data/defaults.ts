import { PLAYER_IDS, type GameRecord, type Honorific, type Player, type PlayerId, type ScoreboardData } from './types'

export const DEFAULT_PLAYERS: Player[] = [
  { id: 'red', name: 'Mom', honorific: 'Queen' },
  { id: 'green', name: 'Dad', honorific: 'King' },
  { id: 'blue', name: 'Maya', honorific: 'Boss' },
  { id: 'yellow', name: 'Leo', honorific: 'Legend' },
]

export function createEmptyData(): ScoreboardData {
  return { schemaVersion: 1, players: DEFAULT_PLAYERS.map((p) => ({ ...p })), games: [] }
}

export function createId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID()
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
}

const isPlayerId = (value: unknown): value is PlayerId => PLAYER_IDS.includes(value as PlayerId)
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/

/** Defensive parser for localStorage contents and restored backup files. */
export function normalizeData(raw: unknown): ScoreboardData | null {
  if (!raw || typeof raw !== 'object') return null
  const source = raw as Partial<ScoreboardData>
  if (!Array.isArray(source.players) || !Array.isArray(source.games)) return null

  const players: Player[] = DEFAULT_PLAYERS.map((fallback) => {
    const found = source.players!.find((p) => p && p.id === fallback.id)
    const name = typeof found?.name === 'string' && found.name.trim() ? found.name.trim().slice(0, 18) : fallback.name
    const honorific: Honorific =
      typeof found?.honorific === 'string' && found.honorific.trim() ? found.honorific.trim().slice(0, 12) : fallback.honorific
    return { id: fallback.id, name, honorific }
  })

  const games: GameRecord[] = []
  for (const game of source.games) {
    if (!game || typeof game !== 'object') continue
    const placements = (game as GameRecord).placements
    if (!Array.isArray(placements) || placements.length !== 4 || !placements.every(isPlayerId)) continue
    if (new Set(placements).size !== 4) continue
    if (typeof game.date !== 'string' || !DATE_RE.test(game.date)) continue
    games.push({
      id: typeof game.id === 'string' && game.id ? game.id : createId(),
      date: game.date,
      createdAt: typeof game.createdAt === 'number' ? game.createdAt : Date.now(),
      placements: [...placements] as GameRecord['placements'],
      note: typeof game.note === 'string' ? game.note.slice(0, 80) : '',
    })
  }

  return { schemaVersion: 1, players, games }
}
