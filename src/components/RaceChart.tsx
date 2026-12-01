import { formatDayShort } from '@/lib/dates'
import { TOKENS } from '@/lib/scoring'
import type { RaceSeries } from '@/lib/stats'
import Pawn from './Pawn'

const W = 340
const H = 206
const PAD = { left: 34, right: 14, top: 14, bottom: 30 }

function niceStep(max: number) {
  for (const step of [20, 40, 50, 100, 200, 250, 500]) if (max / step <= 4) return step
  return 1000
}

/** Cumulative points across the 7 nights of a week, one glossy line per pawn. */
export default function RaceChart({ race, isCurrentWeek }: { race: RaceSeries; isCurrentWeek: boolean }) {
  const plotW = W - PAD.left - PAD.right
  const plotH = H - PAD.top - PAD.bottom
  const step = niceStep(race.max)
  const top = Math.ceil(race.max / step) * step
  const ticks = Array.from({ length: top / step + 1 }, (_, i) => i * step)
  const x = (i: number) => PAD.left + (plotW * i) / 6
  const y = (v: number) => PAD.top + plotH - (plotH * v) / top
  const last = race.lastIndex
  // Leader drawn last so it sits on top of any overlapping lines.
  const drawOrder = [...race.lines].sort((a, b) => a.values[last] - b.values[last])
  const legend = [...race.lines].sort((a, b) => b.values[last] - a.values[last])

  return (
    <div>
      <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full text-ink" role="img" aria-label="Cumulative points after each night of the week">
        {isCurrentWeek && (
          <rect x={x(last) - plotW / 14} y={PAD.top - 6} width={plotW / 7} height={plotH + 12} rx={10} fill="#F2B705" opacity={0.16} />
        )}
        {ticks.map((v) => (
          <g key={v}>
            <line
              x1={PAD.left}
              x2={W - PAD.right}
              y1={y(v)}
              y2={y(v)}
              stroke="currentColor"
              strokeOpacity={v === 0 ? 0.3 : 0.09}
              strokeWidth={v === 0 ? 2 : 1.2}
              strokeDasharray={v === 0 ? undefined : '3 5'}
            />
            <text x={PAD.left - 8} y={y(v) + 3.5} textAnchor="end" className="fill-ink-soft text-[10px] font-bold">
              {v}
            </text>
          </g>
        ))}
        {race.days.map((day, i) => (
          <text
            key={day}
            x={x(i)}
            y={H - 9}
            textAnchor="middle"
            className={`text-[11px] ${isCurrentWeek && i === last ? 'fill-ink font-black' : i > last ? 'fill-ink-soft/50 font-bold' : 'fill-ink-soft font-bold'}`}
          >
            {isCurrentWeek && i === last ? 'Today' : formatDayShort(day)}
          </text>
        ))}
        {drawOrder.map((line, li) => {
          const t = TOKENS[line.player.id]
          const pts = line.values.slice(0, last + 1).map((v, i) => [x(i), y(v)] as const)
          const d = pts.map(([px, py], i) => `${i ? 'L' : 'M'}${px.toFixed(1)},${py.toFixed(1)}`).join(' ')
          const delay = { animationDelay: `${li * 120}ms` }
          return (
            <g key={line.player.id}>
              {pts.length > 1 && (
                <>
                  <path d={d} fill="none" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1" className="animate-draw" style={{ ...delay, stroke: 'var(--color-paper)' }} />
                  <path d={d} fill="none" stroke={t.base} strokeWidth={3.6} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1" className="animate-draw" style={delay} />
                </>
              )}
              {pts.map(([px, py], i) => {
                const isEnd = i === pts.length - 1
                return (
                  <circle
                    key={i}
                    cx={px}
                    cy={py}
                    r={isEnd ? 5.5 : 2.6}
                    fill={t.base}
                    stroke={t.base}
                    strokeWidth={2}
                    className={isEnd ? 'origin-center animate-pop' : undefined}
                    style={isEnd ? { animationDelay: `${900 + li * 120}ms`, transformBox: 'fill-box', stroke: 'var(--color-ink)' } : { fill: 'var(--color-paper)' }}
                  />
                )
              })}
            </g>
          )
        })}
      </svg>
      <ul className="mt-2 grid grid-cols-2 gap-2">
        {legend.map((line, i) => (
          <li key={line.player.id} className="flex items-center gap-2 rounded-xl px-2.5 py-1.5" style={{ background: TOKENS[line.player.id].tint }}>
            <Pawn color={line.player.id} size={18} />
            <span className="min-w-0 flex-1 truncate text-[13px] font-extrabold">
              {i + 1}. {line.player.name}
            </span>
            <span className="font-display text-[16px]">{line.values[last]}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
