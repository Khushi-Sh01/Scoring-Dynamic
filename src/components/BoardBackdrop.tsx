/** Fixed ivory board with faint track squares and the four home yards peeking from the corners. */
export default function BoardBackdrop() {
  const yards = [
    { color: '#D7263D', pos: '-left-28 -top-28' },
    { color: '#13A05A', pos: '-right-28 -top-28' },
    { color: '#2857D9', pos: '-left-28 -bottom-28' },
    { color: '#FFC21A', pos: '-right-28 -bottom-28' },
  ]
  return (
    <div className="board-pattern pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden="true">
      {yards.map((y) => (
        <div
          key={y.color}
          className={`absolute h-72 w-72 rounded-full ${y.pos}`}
          style={{
            background: `radial-gradient(circle, transparent 38%, ${y.color}1f 39%, ${y.color}1f 52%, transparent 53%, transparent 62%, ${y.color}14 63%)`,
          }}
        />
      ))}
    </div>
  )
}
