import { useMemo } from 'react'
import type { Entry, Level } from '../types'
import { addDays, dayKey } from '../lib/dates'
import { ENERGY, MOOD_ORDER, MOODS, toLevel } from '../lib/moods'
import { parseEntries, useStoredState } from '../lib/storage'
import { MoodChart, type DayPoint } from './MoodChart'

type Range = 7 | 30

const average = (values: number[]) => values.reduce((a, b) => a + b, 0) / values.length
const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`

export function Insights() {
  const [entries] = useStoredState<Entry[]>('journal-entries', () => [], parseEntries)
  const [range, setRange] = useStoredState<Range>('journal-summary-range', () => 30, (raw) => (raw === 7 ? 7 : 30))

  const data = useMemo(() => {
    const byDay = new Map<string, Entry[]>()
    for (const entry of entries) {
      const key = dayKey(entry.createdAt)
      byDay.set(key, [...(byDay.get(key) ?? []), entry])
    }

    const today = new Date()
    const days: DayPoint[] = Array.from({ length: range }, (_, i) => {
      const date = addDays(today, i - (range - 1))
      const key = dayKey(date)
      const dayEntries = byDay.get(key) ?? []
      const moods = dayEntries.flatMap((e) => (e.mood ? [e.mood] : []))
      return { key, date, count: dayEntries.length, mood: moods.length ? average(moods) : null }
    })

    // A streak is still alive if today has no entry yet but yesterday does.
    let streak = 0
    let cursor = byDay.has(dayKey(today)) ? today : addDays(today, -1)
    while (byDay.has(dayKey(cursor))) {
      streak++
      cursor = addDays(cursor, -1)
    }

    const inRange = days.flatMap((d) => byDay.get(d.key) ?? [])
    const moods = inRange.flatMap((e) => (e.mood ? [e.mood] : []))
    const energies = inRange.flatMap((e) => (e.energy ? [e.energy] : []))

    const moodCounts = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 } as Record<Level, number>
    for (const m of moods) moodCounts[m]++

    const tagCounts = new Map<string, number>()
    for (const tag of inRange.flatMap((e) => e.tags)) tagCounts.set(tag, (tagCounts.get(tag) ?? 0) + 1)
    const topTags = [...tagCounts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 6)

    return {
      days,
      streak,
      entryCount: inRange.length,
      daysLogged: days.filter((d) => d.count > 0).length,
      avgMood: moods.length ? toLevel(average(moods)) : null,
      avgEnergy: energies.length ? toLevel(average(energies)) : null,
      moodCounts,
      maxMoodCount: Math.max(1, ...Object.values(moodCounts)),
      topTags,
      maxTagCount: Math.max(1, ...topTags.map(([, n]) => n)),
    }
  }, [entries, range])

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <h1 className="page-title">Insights</h1>
          <p className="page-subtitle">How you have been feeling over the last {range} days.</p>
        </div>
        <div className="segmented" role="group" aria-label="Time range">
          {([7, 30] as Range[]).map((r) => (
            <button key={r} className={range === r ? 'active' : ''} aria-pressed={range === r} onClick={() => setRange(r)}>
              {r} days
            </button>
          ))}
        </div>
      </header>

      <dl className="stat-grid">
        <div className="card stat">
          <dt>Current streak</dt>
          <dd>{plural(data.streak, 'day', 'days')}</dd>
        </div>
        <div className="card stat">
          <dt>Days logged</dt>
          <dd>{data.daysLogged}<span className="stat-of"> / {range}</span></dd>
          <span className="stat-note">{plural(data.entryCount, 'entry', 'entries')}</span>
        </div>
        <div className="card stat">
          <dt>Average mood</dt>
          <dd>{data.avgMood ? <>{MOODS[data.avgMood].emoji} {MOODS[data.avgMood].label}</> : '—'}</dd>
        </div>
        <div className="card stat">
          <dt>Average energy</dt>
          <dd>{data.avgEnergy ? ENERGY[data.avgEnergy] : '—'}</dd>
        </div>
      </dl>

      <div className="insights-grid">
        <section className="card chart-card">
          <h2 className="card-title">Mood over time</h2>
          <MoodChart days={data.days} />
        </section>

        <section className="card">
          <h2 className="card-title">Mood breakdown</h2>
          <div className="bars" aria-label="Entries per mood">
            {MOOD_ORDER.map((level) => (
              <div className="bar-row" key={level}>
                <span className="bar-label">{MOODS[level].emoji} {MOODS[level].label}</span>
                <div className="bar-track">
                  {data.moodCounts[level] > 0 && (
                    <div className="bar-fill" style={{ width: `${(data.moodCounts[level] / data.maxMoodCount) * 100}%` }} />
                  )}
                </div>
                <span className="bar-count">{data.moodCounts[level]}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="card">
          <h2 className="card-title">Top tags</h2>
          {data.topTags.length === 0 ? (
            <p className="card-empty">Tag your entries to see what you write about most.</p>
          ) : (
            <div className="bars">
              {data.topTags.map(([tag, n]) => (
                <div className="bar-row" key={tag}>
                  <span className="bar-label">#{tag}</span>
                  <div className="bar-track">
                    <div className="bar-fill" style={{ width: `${(n / data.maxTagCount) * 100}%` }} />
                  </div>
                  <span className="bar-count">{n}</span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
