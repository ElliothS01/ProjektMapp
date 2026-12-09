const pad = (n: number) => String(n).padStart(2, '0')

/** Local calendar day as YYYY-MM-DD. */
export const dayKey = (value: Date | string) => {
  const d = typeof value === 'string' ? new Date(value) : value
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

export const todayKey = () => dayKey(new Date())

export const fromDayKey = (key: string) => {
  const [y, m, d] = key.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export const addDays = (date: Date, days: number) => {
  const copy = new Date(date)
  copy.setDate(copy.getDate() + days)
  return copy
}

/** Timestamp for an entry logged on `key`: now if it is today, otherwise noon that day. */
export const stampFor = (key: string) => {
  if (key === todayKey()) return new Date().toISOString()
  const d = fromDayKey(key)
  d.setHours(12)
  return d.toISOString()
}

export const dayLabel = (key: string) => {
  if (key === todayKey()) return 'Today'
  if (key === dayKey(addDays(new Date(), -1))) return 'Yesterday'
  const d = fromDayKey(key)
  return new Intl.DateTimeFormat('en', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: d.getFullYear() === new Date().getFullYear() ? undefined : 'numeric',
  }).format(d)
}

export const timeLabel = (iso: string) =>
  new Intl.DateTimeFormat('en', { hour: 'numeric', minute: '2-digit' }).format(new Date(iso))

export const longDate = (d = new Date()) =>
  new Intl.DateTimeFormat('en', { weekday: 'long', month: 'long', day: 'numeric' }).format(d)

export const shortDate = (d: Date) =>
  new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric' }).format(d)

export const weekdayShort = (d: Date) =>
  new Intl.DateTimeFormat('en', { weekday: 'short' }).format(d)

export const weekdayInitial = (d: Date) =>
  new Intl.DateTimeFormat('en', { weekday: 'narrow' }).format(d)

export const greeting = () => {
  const h = new Date().getHours()
  if (h < 5) return 'Good night'
  if (h < 12) return 'Good morning'
  if (h < 18) return 'Good afternoon'
  return 'Good evening'
}
