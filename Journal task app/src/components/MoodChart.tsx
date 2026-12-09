import { useEffect, useRef, useState } from 'react'
import { dayLabel, shortDate, weekdayShort } from '../lib/dates'
import { MOOD_ORDER, MOODS, toLevel } from '../lib/moods'

export type DayPoint = {
  key: string
  date: Date
  count: number
  /** Average mood that day (1–5, unrounded), or null if no mood was logged. */
  mood: number | null
}

const HEIGHT = 200
const PAD = { top: 16, right: 16, bottom: 30, left: 44 }

const moodText = (day: DayPoint) => {
  if (day.mood === null) return day.count ? 'No mood logged' : 'No entries'
  const m = MOODS[toLevel(day.mood)]
  return `${m.emoji} ${m.label}`
}

/**
 * Daily mood as a line over the given days. Height carries the mood (emoji on
 * the axis), so one colour is enough. The line breaks on days without a mood.
 */
export function MoodChart({ days }: { days: DayPoint[] }) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(640)
  const [hover, setHover] = useState<number | null>(null)

  useEffect(() => {
    const el = wrapRef.current
    if (!el) return
    const observer = new ResizeObserver(([entry]) => setWidth(Math.floor(entry.contentRect.width)))
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const plotW = Math.max(width - PAD.left - PAD.right, 10)
  const plotH = HEIGHT - PAD.top - PAD.bottom
  const step = plotW / Math.max(days.length - 1, 1)
  const x = (i: number) => PAD.left + i * step
  const y = (mood: number) => PAD.top + ((5 - mood) / 4) * plotH

  // Connect only consecutive days that both have a mood.
  const segments: string[] = []
  let run: string[] = []
  days.forEach((day, i) => {
    if (day.mood === null) {
      if (run.length > 1) segments.push(run.join(' '))
      run = []
    } else {
      run.push(`${x(i)},${y(day.mood)}`)
    }
  })
  if (run.length > 1) segments.push(run.join(' '))

  const last = days.length - 1
  const short = days.length <= 7
  const axisDays = short ? days.map((_, i) => i) : [0, 7, 14, 21, last].filter((i) => i <= last)
  const axisLabel = (i: number) => (i === last ? 'Today' : short ? weekdayShort(days[i].date) : shortDate(days[i].date))
  const hovered = hover === null ? null : days[hover]

  return (
    <div className="chart" ref={wrapRef} onPointerLeave={() => setHover(null)}>
      <svg width={width} height={HEIGHT} aria-hidden>
        {MOOD_ORDER.map((level) => (
          <g key={level}>
            <line className="chart-grid" x1={PAD.left} x2={width - PAD.right} y1={y(level)} y2={y(level)} />
            <text className="chart-emoji" x={PAD.left - 14} y={y(level)} textAnchor="end" dominantBaseline="central">
              {MOODS[level].emoji}
            </text>
          </g>
        ))}

        {axisDays.map((i) => (
          <text
            key={i}
            className="chart-axis"
            x={x(i)}
            y={HEIGHT - 8}
            textAnchor={short ? 'middle' : i === 0 ? 'start' : i === last ? 'end' : 'middle'}
          >
            {axisLabel(i)}
          </text>
        ))}

        {hover !== null && (
          <line className="chart-crosshair" x1={x(hover)} x2={x(hover)} y1={PAD.top} y2={PAD.top + plotH} />
        )}

        {segments.map((points, i) => <polyline key={i} className="chart-line" points={points} />)}

        {days.map((day, i) =>
          day.mood === null ? null : (
            <circle key={day.key} className="chart-dot" cx={x(i)} cy={y(day.mood)} r={hover === i ? 6 : 4.5} />
          ),
        )}

        {/* Invisible full-height columns make hovering easy. */}
        {days.map((day, i) => (
          <rect
            key={day.key}
            className="chart-hit"
            x={x(i) - step / 2}
            y={0}
            width={step}
            height={HEIGHT}
            onPointerEnter={() => setHover(i)}
            onPointerDown={() => setHover(i)}
          />
        ))}
      </svg>

      {hovered && hover !== null && (
        <div
          className="chart-tooltip"
          style={{
            left: Math.min(Math.max(x(hover), 70), width - 70),
            top: (hovered.mood === null ? PAD.top + plotH / 2 : y(hovered.mood)) - 14,
          }}
        >
          <strong>{dayLabel(hovered.key)}</strong>
          <span>{moodText(hovered)}</span>
          {hovered.count > 0 && (
            <span className="chart-tooltip-muted">{hovered.count} {hovered.count === 1 ? 'entry' : 'entries'}</span>
          )}
        </div>
      )}

      <table className="sr-only">
        <caption>Daily mood, last {days.length} days</caption>
        <thead>
          <tr><th>Day</th><th>Mood</th><th>Entries</th></tr>
        </thead>
        <tbody>
          {days.map((day) => (
            <tr key={day.key}>
              <td>{dayLabel(day.key)}</td>
              <td>{day.mood === null ? '—' : MOODS[toLevel(day.mood)].label}</td>
              <td>{day.count}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
