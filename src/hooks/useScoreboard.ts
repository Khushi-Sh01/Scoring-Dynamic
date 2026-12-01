import { useEffect, useState } from 'react'
import { repository } from '@/data'
import { createEmptyData } from '@/data/defaults'
import type { ScoreboardData } from '@/data/types'

/** Live view of the scoreboard from whichever repository is configured. */
export function useScoreboard() {
  const [data, setData] = useState<ScoreboardData>(() => repository.getSnapshot() ?? createEmptyData())
  useEffect(() => repository.subscribe(setData), [])
  return { data, repository }
}
