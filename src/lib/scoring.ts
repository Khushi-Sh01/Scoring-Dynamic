import type { PlayerId } from '@/data/types'

/** Points awarded by finishing position (index 0 = 1st place). */
export const POINTS = [40, 30, 20, 10] as const

export interface PlaceMeta {
  place: 1 | 2 | 3 | 4
  label: string
  points: number
  award: string
  color: string
}

export const PLACES: readonly PlaceMeta[] = [
  { place: 1, label: '1st', points: 40, award: 'Gold Crown', color: '#F2B705' },
  { place: 2, label: '2nd', points: 30, award: 'Silver Medal', color: '#A9B4C2' },
  { place: 3, label: '3rd', points: 20, award: 'Bronze Medal', color: '#C9783A' },
  { place: 4, label: '4th', points: 10, award: 'Wooden Spoon', color: '#A2683A' },
]

export interface TokenStyle {
  colorName: string
  base: string
  dark: string
  light: string
  /** Soft background behind the player's content (theme-aware CSS variable). */
  tint: string
  /** Foreground on top of `base`. */
  onBase: string
  /** Accessible coloured text on the board (theme-aware CSS variable). */
  text: string
}

export const TOKENS: Record<PlayerId, TokenStyle> = {
  red: { colorName: 'Crimson Red', base: '#D7263D', dark: '#93132A', light: '#FF7584', tint: 'var(--tint-red)', onBase: '#FFFFFF', text: 'var(--text-red)' },
  green: { colorName: 'Emerald Green', base: '#13A05A', dark: '#0A6538', light: '#62DB97', tint: 'var(--tint-green)', onBase: '#FFFFFF', text: 'var(--text-green)' },
  blue: { colorName: 'Royal Blue', base: '#2857D9', dark: '#17358C', light: '#7D9DFF', tint: 'var(--tint-blue)', onBase: '#FFFFFF', text: 'var(--text-blue)' },
  yellow: { colorName: 'Sunshine Yellow', base: '#FFC21A', dark: '#B87E00', light: '#FFE58A', tint: 'var(--tint-yellow)', onBase: '#2A2112', text: 'var(--text-yellow)' },
}
