import { createLocalRepository } from './localRepository'
import type { ScoreRepository } from './repository'

/**
 * The single place that decides where scores live.
 * To enable live multi-phone sync, replace this with a cloud adapter, e.g.
 *   export const repository = createFirestoreRepository('our-family')
 * (adapter code for Firestore and Supabase is in README.md).
 */
export const repository: ScoreRepository = createLocalRepository()

export type { ScoreRepository } from './repository'
export * from './types'
