import type { Level } from '../types'

export const LEVELS: Level[] = [1, 2, 3, 4, 5]

/** Display order for moods: happiest first. */
export const MOOD_ORDER: Level[] = [5, 4, 3, 2, 1]

export const MOODS: Record<Level, { label: string; emoji: string; color: string }> = {
  1: { label: 'Awful', emoji: '😞', color: '#c98b7a' },
  2: { label: 'Low', emoji: '😕', color: '#d8ae80' },
  3: { label: 'Okay', emoji: '😐', color: '#cdc394' },
  4: { label: 'Good', emoji: '🙂', color: '#a7ba8c' },
  5: { label: 'Great', emoji: '😄', color: '#7c9a6d' },
}

export const ENERGY: Record<Level, string> = {
  1: 'Drained',
  2: 'Tired',
  3: 'Steady',
  4: 'Energized',
  5: 'Charged',
}

export const isLevel = (value: unknown): value is Level =>
  typeof value === 'number' && LEVELS.includes(value as Level)

/** Rounds an average back to the nearest level. */
export const toLevel = (value: number) => Math.min(5, Math.max(1, Math.round(value))) as Level
