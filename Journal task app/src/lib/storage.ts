import { useEffect, useState } from 'react'
import type { Entry, EntryDraft, Todo } from '../types'
import { isLevel } from './moods'

/** useState that is loaded from and saved to localStorage under `key`. */
export function useStoredState<T>(key: string, fallback: () => T, parse: (raw: unknown) => T = (raw) => raw as T) {
  const [value, setValue] = useState<T>(() => {
    try {
      const saved = localStorage.getItem(key)
      return saved === null ? fallback() : parse(JSON.parse(saved))
    } catch {
      return fallback()
    }
  })

  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value))
  }, [key, value])

  return [value, setValue] as const
}

const text = (value: unknown) => (typeof value === 'string' ? value : '')
const tags = (value: unknown) =>
  Array.isArray(value) ? value.filter((t): t is string => typeof t === 'string') : []

/** Accepts both the current entry shape and the original { id, title, body, date } one. */
export function parseEntries(raw: unknown): Entry[] {
  if (!Array.isArray(raw)) return []
  return raw.map((item) => {
    const e = item as Record<string, unknown>
    const createdAt = typeof e.createdAt === 'string'
      ? e.createdAt
      : new Date(typeof e.id === 'number' ? e.id : Date.now()).toISOString()
    return {
      id: String(e.id ?? crypto.randomUUID()),
      createdAt,
      updatedAt: typeof e.updatedAt === 'string' ? e.updatedAt : createdAt,
      title: text(e.title),
      body: text(e.body),
      mood: isLevel(e.mood) ? e.mood : null,
      energy: isLevel(e.energy) ? e.energy : null,
      tags: tags(e.tags),
      gratitude: text(e.gratitude),
    }
  })
}

export const emptyDraft: EntryDraft = {
  date: '',
  title: '',
  body: '',
  mood: null,
  energy: null,
  tags: [],
  gratitude: '',
}

export function parseDraft(raw: unknown): EntryDraft {
  if (!raw || typeof raw !== 'object') return emptyDraft
  const d = raw as Record<string, unknown>
  return {
    date: text(d.date),
    title: text(d.title),
    body: text(d.body),
    mood: isLevel(d.mood) ? d.mood : null,
    energy: isLevel(d.energy) ? d.energy : null,
    tags: tags(d.tags),
    gratitude: text(d.gratitude),
  }
}

export function parseTodos(raw: unknown): Todo[] {
  if (!Array.isArray(raw)) return []
  return raw
    .map((item) => item as Record<string, unknown>)
    .filter((t) => typeof t.text === 'string')
    .map((t) => ({ id: typeof t.id === 'number' ? t.id : Date.now() + Math.random(), text: t.text as string, done: t.done === true }))
}
