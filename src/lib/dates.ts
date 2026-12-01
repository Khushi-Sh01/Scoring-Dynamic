const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const DAYS_LONG = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

const pad = (n: number) => String(n).padStart(2, '0')

/** All dates are local calendar days formatted YYYY-MM-DD, so weeks follow the family's own clock. */
export function toDateKey(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

export function parseDateKey(key: string): Date {
  const [y, m, d] = key.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export const todayKey = () => toDateKey(new Date())

export function addDays(key: string, days: number): string {
  const date = parseDateKey(key)
  date.setDate(date.getDate() + days)
  return toDateKey(date)
}

/** Weeks run Monday to Sunday; a week is identified by its Monday. */
export function weekStartKey(key: string): string {
  const date = parseDateKey(key)
  const offset = (date.getDay() + 6) % 7
  date.setDate(date.getDate() - offset)
  return toDateKey(date)
}

export const weekDays = (weekKey: string) => Array.from({ length: 7 }, (_, i) => addDays(weekKey, i))

export function formatWeekRange(weekKey: string): string {
  const start = parseDateKey(weekKey)
  const end = parseDateKey(addDays(weekKey, 6))
  const startLabel = `${MONTHS[start.getMonth()]} ${start.getDate()}`
  const endLabel = start.getMonth() === end.getMonth() ? `${end.getDate()}` : `${MONTHS[end.getMonth()]} ${end.getDate()}`
  return `${startLabel} – ${endLabel}`
}

export function weekTitle(weekKey: string, currentWeekKey: string): string {
  if (weekKey === currentWeekKey) return 'This week'
  if (weekKey === addDays(currentWeekKey, -7)) return 'Last week'
  return `Week of ${formatWeekRange(weekKey).split(' – ')[0]}`
}

export const formatDayShort = (key: string) => DAYS[parseDateKey(key).getDay()]

export function formatDateLong(key: string): string {
  const date = parseDateKey(key)
  return `${DAYS_LONG[date.getDay()]}, ${MONTHS[date.getMonth()]} ${date.getDate()}`
}

export function formatDateShort(key: string): string {
  const date = parseDateKey(key)
  return `${DAYS[date.getDay()]} ${MONTHS[date.getMonth()]} ${date.getDate()}`
}

const MONTHS_LONG = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

export const monthStartKey = (key: string) => `${key.slice(0, 7)}-01`

export function addMonths(monthKey: string, months: number): string {
  const date = parseDateKey(monthKey)
  return toDateKey(new Date(date.getFullYear(), date.getMonth() + months, 1))
}

export function monthEndKey(monthKey: string): string {
  const date = parseDateKey(monthKey)
  return toDateKey(new Date(date.getFullYear(), date.getMonth() + 1, 0))
}

export function formatMonth(monthKey: string): string {
  const date = parseDateKey(monthKey)
  return `${MONTHS_LONG[date.getMonth()]} ${date.getFullYear()}`
}

export const dayOfMonth = (key: string) => parseDateKey(key).getDate()
