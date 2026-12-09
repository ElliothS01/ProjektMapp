export type Section = 'journal' | 'insights' | 'todos'

/** 1 = lowest, 5 = highest. Used for both mood and energy. */
export type Level = 1 | 2 | 3 | 4 | 5

export type Entry = {
  id: string
  /** ISO timestamp; decides which day the entry belongs to. */
  createdAt: string
  updatedAt: string
  title: string
  body: string
  mood: Level | null
  energy: Level | null
  tags: string[]
  gratitude: string
}

/** What the editor works on. `date` is a local YYYY-MM-DD key; '' means today. */
export type EntryDraft = {
  date: string
  title: string
  body: string
  mood: Level | null
  energy: Level | null
  tags: string[]
  gratitude: string
}

export type Todo = {
  id: number
  text: string
  done: boolean
}
