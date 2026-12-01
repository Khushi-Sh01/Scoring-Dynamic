import { addDays, todayKey, weekStartKey } from '@/lib/dates'
import { createId } from './defaults'
import type { GameRecord, Placement, Player, PlayerId, ScoreboardData } from './types'

const NOTES = ['Double 6 comeback!', 'Nail-biter finish', 'Triple capture chaos', 'Home stretch heartbreak', 'Safe-square standoff', '', '', '']

/** Small deterministic PRNG so the sample week looks the same every time. */
function seeded(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296
    return seed / 4294967296
  }
}

/** Builds last week plus this week (up to today) so every screen has something to show. */
export function createSampleData(players: Player[]): ScoreboardData {
  const random = seeded(7)
  const skill: Record<PlayerId, number> = { red: 1.35, green: 1.0, blue: 1.15, yellow: 0.85 }
  const today = todayKey()
  const start = addDays(weekStartKey(today), -7)
  const games: GameRecord[] = []

  for (let day = start; day <= today; day = addDays(day, 1)) {
    if (random() < 0.12) continue
    const count = random() < 0.35 ? 2 : 1
    for (let n = 0; n < count; n++) {
      const order = players
        .map((p) => ({ id: p.id, roll: random() * skill[p.id] }))
        .sort((a, b) => b.roll - a.roll)
        .map((x) => x.id) as Placement
      games.push({
        id: createId(),
        date: day,
        createdAt: new Date(`${day}T19:00:00`).getTime() + n * 3_600_000,
        placements: order,
        note: NOTES[Math.floor(random() * NOTES.length)],
      })
    }
  }

  return { schemaVersion: 1, players, games }
}
