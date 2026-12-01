/** Lucide-style stroked wooden spoon (Lucide has no spoon glyph). */
export default function WoodenSpoonIcon({ size = 24, className = '', strokeWidth = 2 }: { size?: number; className?: string; strokeWidth?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <ellipse cx="16.2" cy="7.8" rx="4.1" ry="5.6" transform="rotate(45 16.2 7.8)" />
      <path d="M12.6 11.4 4 20" />
    </svg>
  )
}
