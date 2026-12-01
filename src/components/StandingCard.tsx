import { TOKENS } from '@/lib/scoring'
import type { Standing } from '@/lib/stats'
import Pawn from './Pawn'
import PlaceBadge from './PlaceBadge'

export default function StandingCard({ standing, rank, leaderPoints }: { standing: Standing; rank: number; leaderPoints: number }) {
  const t = TOKENS[standing.player.id]
  const share = leaderPoints ? Math.round((standing.points / leaderPoints) * 100) : 0
  const stats: [string, string | number][] = [
    ['Games', standing.games],
    ['Wins', standing.wins],
    ['Avg', standing.avg ? standing.avg.toFixed(1) : '–'],
  ]

  return (
    <li className="tile animate-rise p-3.5" style={{ animationDelay: `${120 + rank * 70}ms` }}>
      <div className="flex items-center gap-3">
        <PlaceBadge index={rank} size={34} />
        <Pawn color={standing.player.id} size={32} />
        <div className="min-w-0 flex-1">
          <p className="truncate font-display text-[21px] leading-tight">{standing.player.name}</p>
          <p className="text-[12px] font-extrabold" style={{ color: t.text }}>
            {t.colorName}
          </p>
        </div>
        <div className="text-right">
          <p className="font-display text-[30px] leading-none">{standing.points}</p>
          <p className="text-[10px] font-black tracking-[0.14em] text-ink-soft uppercase">points</p>
        </div>
      </div>
      <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-ink/[0.07]" aria-hidden="true">
        <div className="h-full rounded-full transition-[width] duration-700 ease-out" style={{ width: `${share}%`, background: t.base }} />
      </div>
      <dl className="mt-3 grid grid-cols-3 gap-2">
        {stats.map(([label, value]) => (
          <div key={label} className="rounded-xl px-2 py-1.5 text-center" style={{ background: t.tint }}>
            <dt className="text-[10px] font-black tracking-[0.12em] text-ink-soft uppercase">{label}</dt>
            <dd className="font-display text-[19px] leading-tight">{value}</dd>
          </div>
        ))}
      </dl>
    </li>
  )
}
