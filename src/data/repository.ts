import type { GameRecord, Player, ScoreboardData } from './types'

/**
 * Storage boundary for the whole app. UI code only talks to this interface,
 * so swapping localStorage for Firestore or Supabase is a one-line change in
 * `src/data/index.ts`. See README.md for ready-to-paste cloud adapters.
 */
export interface ScoreRepository {
  /** Short label shown in the Family screen, e.g. "This device". */
  readonly label: string
  /** True when changes are shared live with other phones. */
  readonly isShared: boolean
  /** Last known data, used for the first render. May be null for remote stores. */
  getSnapshot(): ScoreboardData | null
  /** Calls `onChange` with the latest data now and on every change. Returns an unsubscribe function. */
  subscribe(onChange: (data: ScoreboardData) => void): () => void
  addGame(game: GameRecord): Promise<void>
  deleteGame(id: string): Promise<void>
  updatePlayers(players: Player[]): Promise<void>
  /** Overwrites everything (restore from backup, sample data, reset). */
  replaceAll(data: ScoreboardData): Promise<void>
}
