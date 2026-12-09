import { useRef, useState, type CSSProperties, type KeyboardEvent } from 'react'
import type { Entry, EntryDraft } from '../types'
import { dayKey, dayLabel, todayKey } from '../lib/dates'
import { ENERGY, LEVELS, MOOD_ORDER, MOODS } from '../lib/moods'
import { dailyPromptIndex, PROMPTS } from '../lib/prompts'
import { emptyDraft, parseDraft, useStoredState } from '../lib/storage'
import { Icon } from './Icon'

type Props = {
  /** The entry being edited, or null when writing a new one. */
  editing: Entry | null
  allTags: string[]
  onSave: (draft: EntryDraft) => void
  onCancel: () => void
  onDelete: (entry: Entry) => void
  /** Mobile only: go back to the entry list. */
  onBack: () => void
}

const fromEntry = (e: Entry): EntryDraft => ({
  date: dayKey(e.createdAt),
  title: e.title,
  body: e.body,
  mood: e.mood,
  energy: e.energy,
  tags: e.tags,
  gratitude: e.gratitude,
})

const cleanTag = (raw: string) => raw.trim().toLowerCase().replace(/^#+/, '').replace(/\s+/g, '-')

/**
 * Form for writing or editing an entry. A new entry is kept as a draft in
 * localStorage while you type; edits to an existing entry stay in memory.
 * The parent should give it a `key` that changes with `editing`.
 */
export function EntryEditor({ editing, allTags, onSave, onCancel, onDelete, onBack }: Props) {
  const [stored, setStored] = useStoredState<EntryDraft>('journal-draft', () => emptyDraft, parseDraft)
  const [local, setLocal] = useState<EntryDraft>(() => (editing ? fromEntry(editing) : emptyDraft))
  const [tagInput, setTagInput] = useState('')
  const [promptIndex, setPromptIndex] = useState(dailyPromptIndex)
  const bodyRef = useRef<HTMLTextAreaElement>(null)
  const prompt = PROMPTS[promptIndex]

  const draft = editing ? local : stored
  const update = (patch: Partial<EntryDraft>) => (editing ? setLocal : setStored)((current) => ({ ...current, ...patch }))

  const hasContent = Boolean(
    draft.title.trim() || draft.body.trim() || draft.gratitude.trim() || draft.mood || draft.energy || draft.tags.length,
  )
  const canSave = Boolean(draft.title.trim() || draft.body.trim() || draft.mood)

  const addTags = (raw: string[], rest = '') => {
    const next = [...draft.tags]
    for (const tag of raw.map(cleanTag)) if (tag && !next.includes(tag)) next.push(tag)
    if (next.length !== draft.tags.length) update({ tags: next })
    setTagInput(rest)
  }

  const onTagKey = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter' || event.key === ',') {
      event.preventDefault()
      addTags([tagInput])
    } else if (event.key === 'Backspace' && !tagInput && draft.tags.length) {
      update({ tags: draft.tags.slice(0, -1) })
    }
  }

  const submit = (event?: { preventDefault: () => void }) => {
    event?.preventDefault()
    if (!canSave) return
    const pending = cleanTag(tagInput)
    const tags = pending && !draft.tags.includes(pending) ? [...draft.tags, pending] : draft.tags
    onSave({ ...draft, tags, date: draft.date || todayKey() })
    setTagInput('')
    if (!editing) setStored(emptyDraft)
  }

  return (
    <form
      className="editor"
      onSubmit={submit}
      onKeyDown={(event) => {
        if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') submit(event)
        if (event.key === 'Escape' && editing) onCancel()
      }}
    >
      <div className="editor-toolbar">
        <button type="button" className="icon-button back-button" aria-label="Back to entries" onClick={onBack}>
          <Icon name="back" size={20} />
        </button>
        <span className="editor-status">
          {editing ? `Editing · ${dayLabel(dayKey(editing.createdAt))}` : 'New entry'}
        </span>
        <input
          type="date"
          className="date-input"
          aria-label="Entry date"
          value={draft.date || todayKey()}
          max={todayKey()}
          onChange={(event) => update({ date: event.target.value === todayKey() ? '' : event.target.value })}
        />
        {editing && (
          <button type="button" className="icon-button danger" aria-label="Delete entry" title="Delete entry" onClick={() => onDelete(editing)}>
            <Icon name="trash" />
          </button>
        )}
      </div>

      <div className="editor-scroll">
        <div className="editor-inner">
          <input
            aria-label="Entry title"
            className="title-input"
            placeholder="Title"
            value={draft.title}
            onChange={(event) => update({ title: event.target.value })}
          />

          <div className="props">
            <div className="prop">
              <span className="prop-label">Mood</span>
              <div className="prop-value">
                <div className="mood-picker" role="group" aria-label="Mood">
                  {MOOD_ORDER.map((level) => (
                    <button
                      type="button"
                      key={level}
                      className={draft.mood === level ? 'mood-option selected' : 'mood-option'}
                      style={{ '--mood': MOODS[level].color } as CSSProperties}
                      title={MOODS[level].label}
                      aria-label={MOODS[level].label}
                      aria-pressed={draft.mood === level}
                      onClick={() => update({ mood: draft.mood === level ? null : level })}
                    >
                      {MOODS[level].emoji}
                    </button>
                  ))}
                </div>
                <span className="prop-hint">{draft.mood ? MOODS[draft.mood].label : 'How are you feeling?'}</span>
              </div>
            </div>

            <div className="prop">
              <span className="prop-label">Energy</span>
              <div className="prop-value">
                <div className="energy-picker" role="group" aria-label="Energy">
                  {LEVELS.map((level) => (
                    <button
                      type="button"
                      key={level}
                      title={ENERGY[level]}
                      aria-label={ENERGY[level]}
                      aria-pressed={draft.energy === level}
                      className={draft.energy && level <= draft.energy ? 'energy-bar filled' : 'energy-bar'}
                      onClick={() => update({ energy: draft.energy === level ? null : level })}
                    />
                  ))}
                </div>
                <span className="prop-hint">{draft.energy ? ENERGY[draft.energy] : 'Not set'}</span>
              </div>
            </div>

            <div className="prop">
              <span className="prop-label">Tags</span>
              <div className="prop-value tag-input">
                {draft.tags.map((tag) => (
                  <span className="chip" key={tag}>
                    #{tag}
                    <button type="button" aria-label={`Remove tag ${tag}`} onClick={() => update({ tags: draft.tags.filter((t) => t !== tag) })}>
                      <Icon name="close" size={12} />
                    </button>
                  </span>
                ))}
                <input
                  aria-label="Add tag"
                  list="known-tags"
                  placeholder={draft.tags.length ? 'Add tag' : 'Add tags…'}
                  value={tagInput}
                  onChange={(event) => {
                    const parts = event.target.value.split(',')
                    const rest = parts.pop() ?? ''
                    if (parts.length) addTags(parts, rest)
                    else setTagInput(rest)
                  }}
                  onKeyDown={onTagKey}
                  onBlur={() => tagInput && addTags([tagInput])}
                />
                <datalist id="known-tags">
                  {allTags.filter((t) => !draft.tags.includes(t)).map((tag) => <option key={tag} value={tag} />)}
                </datalist>
              </div>
            </div>

            <label className="prop">
              <span className="prop-label">Good thing</span>
              <input
                className="prop-value prop-input"
                placeholder="Something you're grateful for"
                value={draft.gratitude}
                onChange={(event) => update({ gratitude: event.target.value })}
              />
            </label>
          </div>

          {!editing && draft.title !== prompt && (
            <div className="prompt">
              <span className="prompt-label">Prompt</span>
              <p className="prompt-text">{prompt}</p>
              <div className="prompt-actions">
                <button
                  type="button"
                  className="icon-button"
                  aria-label="Show another prompt"
                  title="Another prompt"
                  onClick={() => setPromptIndex((i) => (i + 1) % PROMPTS.length)}
                >
                  <Icon name="refresh" size={16} />
                </button>
                <button
                  type="button"
                  className="text-button"
                  onClick={() => {
                    if (!draft.title.trim()) update({ title: prompt })
                    bodyRef.current?.focus()
                  }}
                >
                  Write about this
                </button>
              </div>
            </div>
          )}

          <textarea
            ref={bodyRef}
            aria-label="Entry"
            className="body-input"
            placeholder="Start writing…"
            value={draft.body}
            onChange={(event) => update({ body: event.target.value })}
          />
        </div>
      </div>

      <div className="editor-footer">
        <span className="hint">
          {editing ? 'Esc to cancel · Ctrl + Enter to save' : hasContent ? 'Draft saved' : 'Ctrl + Enter to save'}
        </span>
        <div className="editor-buttons">
          {editing ? (
            <button type="button" className="button ghost" onClick={onCancel}>Cancel</button>
          ) : hasContent && (
            <button type="button" className="button ghost" onClick={() => { setStored(emptyDraft); setTagInput('') }}>Clear</button>
          )}
          <button className="button primary" type="submit" disabled={!canSave}>
            {editing ? 'Save changes' : 'Save entry'}
          </button>
        </div>
      </div>
    </form>
  )
}
