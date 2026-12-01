import { ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react'
import { formatWeekRange, weekTitle } from '@/lib/dates'

interface WeekPickerProps {
  weeks: string[]
  value: string
  currentWeek: string
  onChange: (weekKey: string) => void
}

/** Older/newer arrows around a native dropdown of every week with games. */
export default function WeekPicker({ weeks, value, currentWeek, onChange }: WeekPickerProps) {
  const index = weeks.indexOf(value)
  const older = weeks[index + 1]
  const newer = index > 0 ? weeks[index - 1] : undefined
  const arrow = 'tile press flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl disabled:opacity-35 disabled:shadow-none'

  return (
    <div className="flex items-center gap-2">
      <button type="button" className={arrow} disabled={!older} onClick={() => older && onChange(older)} aria-label="Previous week">
        <ChevronLeft size={22} strokeWidth={2.6} />
      </button>
      <label className="tile relative flex h-12 min-w-0 flex-1 items-center justify-center gap-2 rounded-2xl px-3">
        <span className="flex min-w-0 flex-col items-center">
          <span className="max-w-full truncate font-display text-[16px] leading-none">{weekTitle(value, currentWeek)}</span>
          <span className="mt-1 max-w-full truncate text-[12px] leading-none font-bold text-ink-soft">{formatWeekRange(value)}</span>
        </span>
        <ChevronDown size={16} strokeWidth={2.8} className="shrink-0 text-ink-soft" />
        <select
          aria-label="Choose week"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="absolute inset-0 cursor-pointer opacity-0"
        >
          {weeks.map((week) => (
            <option key={week} value={week}>
              {weekTitle(week, currentWeek)} · {formatWeekRange(week)}
            </option>
          ))}
        </select>
      </label>
      <button type="button" className={arrow} disabled={!newer} onClick={() => newer && onChange(newer)} aria-label="Next week">
        <ChevronRight size={22} strokeWidth={2.6} />
      </button>
    </div>
  )
}
