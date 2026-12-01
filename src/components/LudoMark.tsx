import { useId } from 'react'

/** The Ludo board's central "home" square: four coloured triangles meeting at a star. */
export default function LudoMark({ size = 40 }: { size?: number }) {
  const clipId = `${useId().replace(/:/g, '')}clip`
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true" className="shrink-0">
      <defs>
        <clipPath id={clipId}>
          <rect x="2" y="2" width="36" height="36" rx="9" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clipId})`}>
        <path d="M2 2H38L20 20Z" fill="#13A05A" />
        <path d="M38 2V38L20 20Z" fill="#FFC21A" />
        <path d="M38 38H2L20 20Z" fill="#2857D9" />
        <path d="M2 38V2L20 20Z" fill="#D7263D" />
        <path d="M2 2L38 38M38 2L2 38" stroke="#1F1A2E" strokeWidth="1.6" />
      </g>
      <rect x="2" y="2" width="36" height="36" rx="9" fill="none" stroke="#1F1A2E" strokeWidth="2.5" />
      <circle cx="20" cy="20" r="6.5" fill="#FFFDF8" stroke="#1F1A2E" strokeWidth="2" />
      <path d="M20 16.2l1.1 2.3 2.5.3-1.8 1.8.4 2.5-2.2-1.2-2.2 1.2.4-2.5-1.8-1.8 2.5-.3z" fill="#F2B705" />
    </svg>
  )
}
