import { createEmptyData, normalizeData } from './defaults'
import type { ScoreRepository } from './repository'
import type { ScoreboardData } from './types'

const STORAGE_KEY = 'ludo-night-scorekeeper:v1'

function read(): ScoreboardData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return normalizeData(JSON.parse(raw)) ?? createEmptyData()
  } catch {
    // Corrupt or unavailable storage falls back to a fresh board.
  }
  return createEmptyData()
}

/** Persists to localStorage and keeps other open tabs in sync via the `storage` event. */
export function createLocalRepository(): ScoreRepository {
  let data = read()
  const listeners = new Set<(data: ScoreboardData) => void>()

  const emit = () => listeners.forEach((listener) => listener(data))
  const commit = async (next: ScoreboardData) => {
    data = next
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    } catch {
      // Private mode or full storage: keep working in memory.
    }
    emit()
  }

  if (typeof window !== 'undefined') {
    window.addEventListener('storage', (event) => {
      if (event.key !== STORAGE_KEY) return
      data = read()
      emit()
    })
  }

  return {
    label: 'This device',
    isShared: false,
    getSnapshot: () => data,
    subscribe(onChange) {
      listeners.add(onChange)
      onChange(data)
      return () => listeners.delete(onChange)
    },
    addGame: (game) => commit({ ...data, games: [...data.games.filter((g) => g.id !== game.id), game] }),
    deleteGame: (id) => commit({ ...data, games: data.games.filter((g) => g.id !== id) }),
    updatePlayers: (players) => commit({ ...data, players }),
    replaceAll: (next) => commit(next),
  }
}
