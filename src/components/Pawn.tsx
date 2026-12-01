import { useId } from 'react'
import { Crown } from 'lucide-react'
import type { PlayerId } from '@/data/types'
import { TOKENS } from '@/lib/scoring'

interface PawnProps {
  color: PlayerId
  size?: number
  crown?: boolean
  className?: string
  label?: string
}

/** Glossy classic Ludo pawn. Height is 1.25x the width. */
export default function Pawn({ color, size = 48, crown = false, className = '', label }: PawnProps) {
  const uid = useId().replace(/:/g, '')
  const t = TOKENS[color]
  const height = size * 1.25
  const ink = '#1F1A2E'

  return (
    <span
      className={`relative inline-block shrink-0 ${className}`}
      style={{ width: size, height }}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      {crown && (
        <span className="absolute left-1/2 z-10 -translate-x-1/2" style={{ top: -size * 0.3 }}>
          <Crown size={Math.round(size * 0.48)} fill="#F2B705" color={ink} strokeWidth={2.4} className="animate-bob" />
        </span>
      )}
      <svg viewBox="0 0 64 80" width={size} height={height} className="block overflow-visible">
        <defs>
          <radialGradient id={`${uid}h`} cx="36%" cy="30%" r="75%">
            <stop offset="0%" stopColor={t.light} />
            <stop offset="48%" stopColor={t.base} />
            <stop offset="100%" stopColor={t.dark} />
          </radialGradient>
          <linearGradient id={`${uid}b`} x1="0" x2="1" y1="0" y2="0">
            <stop offset="0%" stopColor={t.light} />
            <stop offset="42%" stopColor={t.base} />
            <stop offset="100%" stopColor={t.dark} />
          </linearGradient>
        </defs>
        <ellipse cx="32" cy="75" rx="25" ry="4.5" fill={ink} opacity="0.14" />
        <ellipse cx="32" cy="68" rx="23" ry="7.5" fill={t.dark} stroke={ink} strokeWidth="2.5" />
        <ellipse cx="32" cy="64.5" rx="23" ry="7.5" fill={`url(#${uid}b)`} stroke={ink} strokeWidth="2.5" />
        <path
          d="M15 63C19 52 25 46 25.5 37H38.5C39 46 45 52 49 63C44 67.5 20 67.5 15 63Z"
          fill={`url(#${uid}b)`}
          stroke={ink}
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <ellipse cx="32" cy="37" rx="11.5" ry="4.2" fill={t.base} stroke={ink} strokeWidth="2.5" />
        <circle cx="32" cy="22" r="13.5" fill={`url(#${uid}h)`} stroke={ink} strokeWidth="2.5" />
        <ellipse cx="26.5" cy="16" rx="5.2" ry="3.2" fill="#fff" opacity="0.75" transform="rotate(-32 26.5 16)" />
        <path d="M21.5 59C23.5 51 27 46.5 28 41" stroke="#fff" strokeOpacity="0.45" strokeWidth="2.6" strokeLinecap="round" fill="none" />
      </svg>
    </span>
  )
}
