import { useEffect, useMemo, useState, type CSSProperties } from 'react'
import type { Entry, EntryDraft, Level } from '../types'
import { dayKey, dayLabel, stampFor } from '../lib/dates'
import { MOOD_ORDER, MOODS } from '../lib/moods'
import { parseEntries, useStoredState } from '../lib/storage'
import { EntryEditor } from './EntryEditor'
import { Icon } from './Icon'
import { NoteListItem } from './NoteListItem'

type Toast = { message: string; undo?: Entry }

export function Journal({ newEntrySignal }: { newEntrySignal: number }) {
  const [entries, setEntries] = useStoredState<Entry[]>('journal-entries', () => [], parseEntries)
  const [editingId, setEditingId] = useState<string | null>(null)
  // Which pane is shown on narrow screens, where only one fits.
  const [pane, setPane] = useState<'list' | 'editor'>('list')
  const [query, setQuery] = useState('')
  const [moodFilter, setMoodFilter] = useState<Level | null>(null)
  const [tagFilter, setTagFilter] = useState<string | null>(null)
  const [toast, setToast] = useState<Toast | null>(null)

  const editing = entries.find((e) => e.id === editingId) ?? null
  const allTags = useMemo(() => [...new Set(entries.flatMap((e) => e.tags))].sort(), [entries])

  const groups = useMemo(() => {
    const q = query.trim().toLowerCase()
    const matches = entries
      .filter((e) => !moodFilter || e.mood === moodFilter)
      .filter((e) => !tagFilter || e.tags.includes(tagFilter))
      .filter((e) => !q || [e.title, e.body, e.gratitude, ...e.tags].some((field) => field.toLowerCase().includes(q)))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))

    const byDay = new Map<string, Entry[]>()
    for (const entry of matches) {
      const key = dayKey(entry.createdAt)
      byDay.set(key, [...(byDay.get(key) ?? []), entry])
    }
    return [...byDay]
  }, [entries, query, moodFilter, tagFilter])

  const filtering = Boolean(query.trim() || moodFilter || tagFilter)

  const startNew = () => {
    setEditingId(null)
    setPane('editor')
  }

  // The sidebar's "New entry" button.
  useEffect(() => {
    if (newEntrySignal) startNew()
  }, [newEntrySignal])

  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(null), 5000)
    return () => clearTimeout(timer)
  }, [toast])

  const save = (draft: EntryDraft) => {
    const now = new Date().toISOString()
    const fields = {
      title: draft.title.trim(),
      body: draft.body.trim(),
      mood: draft.mood,
      energy: draft.energy,
      tags: draft.tags,
      gratitude: draft.gratitude.trim(),
    }
    if (editing) {
      const createdAt = draft.date === dayKey(editing.createdAt) ? editing.createdAt : stampFor(draft.date)
      setEntries((current) => current.map((e) => (e.id === editing.id ? { ...e, ...fields, createdAt, updatedAt: now } : e)))
      setEditingId(null)
      setToast({ message: 'Changes saved' })
    } else {
      setEntries((current) => [{ id: crypto.randomUUID(), createdAt: stampFor(draft.date), updatedAt: now, ...fields }, ...current])
      setToast({ message: 'Entry saved' })
    }
    setPane('list')
  }

  const remove = (entry: Entry) => {
    setEntries((current) => current.filter((e) => e.id !== entry.id))
    setEditingId(null)
    setPane('list')
    setToast({ message: 'Entry deleted', undo: entry })
  }

  const clearFilters = () => {
    setQuery('')
    setMoodFilter(null)
    setTagFilter(null)
  }

  return (
    <div className="journal" data-pane={pane}>
      <section className="list-pane" aria-label="Entries">
        <header className="list-header">
          <div className="list-title-row">
            <div>
              <h1 className="list-title">Journal</h1>
              <p className="list-count">{entries.length} {entries.length === 1 ? 'entry' : 'entries'}</p>
            </div>
            <button className="icon-button filled" aria-label="New entry" title="New entry" onClick={startNew}>
              <Icon name="plus" />
            </button>
          </div>

          <label className="search">
            <Icon name="search" size={16} />
            <input
              type="search"
              placeholder="Search entries"
              aria-label="Search entries"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </label>

          <div className="chip-row" role="group" aria-label="Filter by mood">
            {MOOD_ORDER.map((level) => (
              <button
                key={level}
                className={moodFilter === level ? 'filter-chip mood active' : 'filter-chip mood'}
                style={{ '--mood': MOODS[level].color } as CSSProperties}
                aria-pressed={moodFilter === level}
                title={MOODS[level].label}
                aria-label={`Only ${MOODS[level].label.toLowerCase()} entries`}
                onClick={() => setMoodFilter(moodFilter === level ? null : level)}
              >
                {MOODS[level].emoji}
              </button>
            ))}
          </div>

          {allTags.length > 0 && (
            <div className="chip-row scrollable" role="group" aria-label="Filter by tag">
              {allTags.map((tag) => (
                <button
                  key={tag}
                  className={tagFilter === tag ? 'filter-chip active' : 'filter-chip'}
                  aria-pressed={tagFilter === tag}
                  onClick={() => setTagFilter(tagFilter === tag ? null : tag)}
                >
                  #{tag}
                </button>
              ))}
            </div>
          )}

          {filtering && (
            <button className="text-button clear-filters" onClick={clearFilters}>Clear filters</button>
          )}
        </header>

        <div className="note-list">
          {groups.length === 0 ? (
            <div className="list-empty">
              <Icon name={filtering ? 'search' : 'journal'} size={28} />
              <p>{filtering ? 'No entries match.' : 'No entries yet.'}</p>
              <span>{filtering ? 'Try another search or filter.' : 'Write your first one in the editor.'}</span>
            </div>
          ) : (
            groups.map(([key, dayEntries]) => (
              <div className="note-group" key={key}>
                <h2 className="note-group-heading">{dayLabel(key)}</h2>
                {dayEntries.map((entry) => (
                  <NoteListItem
                    key={entry.id}
                    entry={entry}
                    selected={entry.id === editingId}
                    onSelect={() => {
                      setEditingId(entry.id)
                      setPane('editor')
                    }}
                  />
                ))}
              </div>
            ))
          )}
        </div>
      </section>

      <section className="editor-pane" aria-label="Editor">
        <EntryEditor
          key={editing?.id ?? 'new'}
          editing={editing}
          allTags={allTags}
          onSave={save}
          onCancel={() => {
            setEditingId(null)
            setPane('list')
          }}
          onDelete={remove}
          onBack={() => setPane('list')}
        />
      </section>

      {toast && (
        <div className="toast" role="status">
          <Icon name="check" size={16} />
          <span>{toast.message}</span>
          {toast.undo && (
            <button
              onClick={() => {
                const restored = toast.undo!
                setEntries((current) => [...current, restored])
                setToast(null)
              }}
            >
              Undo
            </button>
          )}
        </div>
      )}
    </div>
  )
}
