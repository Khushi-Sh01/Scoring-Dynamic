import { Crown, Medal } from 'lucide-react'
import { PLACES } from '@/lib/scoring'
import WoodenSpoonIcon from './WoodenSpoonIcon'

/** Round award token: gold crown, silver and bronze medals, wooden spoon. */
export default function PlaceBadge({ index, size = 36 }: { index: number; size?: number }) {
  const place = PLACES[index]
  const icon = Math.round(size * 0.52)
  return (
    <span
      className="inline-flex shrink-0 items-center justify-center rounded-full border-2 border-ink"
      style={{
        width: size,
        height: size,
        background: `radial-gradient(circle at 32% 28%, #ffffffcc, ${place.color} 58%)`,
        boxShadow: '0 2px 0 0 var(--color-edge)',
      }}
      title={`${place.label} · ${place.award}`}
    >
      {index === 0 && <Crown size={icon} color="#1F1A2E" fill="#FFF1C2" strokeWidth={2.2} />}
      {(index === 1 || index === 2) && <Medal size={icon} color="#1F1A2E" strokeWidth={2.2} />}
      {index === 3 && <WoodenSpoonIcon size={icon} className="text-ink" strokeWidth={2.4} />}
    </span>
  )
}
