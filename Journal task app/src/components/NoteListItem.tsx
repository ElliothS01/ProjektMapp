import type { CSSProperties } from 'react'
import type { Entry } from '../types'
import { timeLabel } from '../lib/dates'
import { MOODS } from '../lib/moods'

type Props = {
  entry: Entry
  selected: boolean
  onSelect: () => void
}

export function NoteListItem({ entry, selected, onSelect }: Props) {
  const mood = entry.mood ? MOODS[entry.mood] : null
  const snippet = (entry.body || entry.gratitude).replace(/\s+/g, ' ').trim()

  return (
    <button
      className={selected ? 'note-item selected' : 'note-item'}
      style={mood ? ({ '--mood': mood.color } as CSSProperties) : undefined}
      aria-current={selected || undefined}
      onClick={onSelect}
    >
      <span className="note-head">
        <span className="note-title">{entry.title || 'Untitled entry'}</span>
        {mood && <span className="note-mood" title={mood.label} aria-label={mood.label}>{mood.emoji}</span>}
      </span>
      {snippet && <span className="note-snippet">{snippet}</span>}
      <span className="note-meta">
        <span>{timeLabel(entry.createdAt)}</span>
        {entry.tags.slice(0, 2).map((tag) => <span className="note-tag" key={tag}>#{tag}</span>)}
        {entry.tags.length > 2 && <span>+{entry.tags.length - 2}</span>}
      </span>
    </button>
  )
}
