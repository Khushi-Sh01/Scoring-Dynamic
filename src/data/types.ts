/** The four classic Ludo token colours double as stable player ids. */
export type PlayerId = 'red' | 'green' | 'blue' | 'yellow'

export const PLAYER_IDS: readonly PlayerId[] = ['red', 'green', 'blue', 'yellow']

/** Player-chosen title for the "___ of 40s" badge, e.g. King, Queen, Boss, Legend. */
export type Honorific = string

export const TITLE_PRESETS = ['King', 'Queen', 'Boss', 'Legend', 'Champ', 'Ace'] as const

export interface Player {
  id: PlayerId
  name: string
  honorific: Honorific
}

/** Finishing order for one match: index 0 is 1st place, index 3 is 4th place. */
export type Placement = [PlayerId, PlayerId, PlayerId, PlayerId]

export interface GameRecord {
  id: string
  /** Local calendar date of the game night, formatted YYYY-MM-DD. */
  date: string
  /** Epoch milliseconds; orders games played on the same night. */
  createdAt: number
  placements: Placement
  note: string
}

export interface ScoreboardData {
  schemaVersion: 1
  players: Player[]
  games: GameRecord[]
}
