import { useEffect, useRef, useState } from 'react'

const PIPS: Record<number, number[]> = {
  1: [4],
  2: [0, 8],
  3: [0, 4, 8],
  4: [0, 2, 6, 8],
  5: [0, 2, 4, 6, 8],
  6: [0, 2, 3, 5, 6, 8],
}

/** Rotation that brings each face to the front. */
const FACE_ROTATION: Record<number, [number, number]> = {
  1: [0, 0],
  6: [0, 180],
  3: [0, -90],
  4: [0, 90],
  2: [-90, 0],
  5: [90, 0],
}

/** CSS 3D dice. Increment `rollSignal` to roll it to a random face. */
export default function Dice3D({ size = 40, rollSignal = 0 }: { size?: number; rollSignal?: number }) {
  const [rotation, setRotation] = useState<[number, number]>([0, 0])
  const turns = useRef(0)

  useEffect(() => {
    if (!rollSignal) return
    const face = 1 + Math.floor(Math.random() * 6)
    turns.current += 2
    const [x, y] = FACE_ROTATION[face]
    setRotation([x + 360 * turns.current, y + 360 * (turns.current - 1)])
  }, [rollSignal])

  return (
    <div className="dice-scene" style={{ ['--dice-size' as string]: `${size}px` }} aria-hidden="true">
      <div className="dice-tilt">
        <div className="dice-cube" style={{ transform: `rotateX(${rotation[0]}deg) rotateY(${rotation[1]}deg)` }}>
          {[1, 2, 3, 4, 5, 6].map((face) => (
            <div key={face} className="dice-face" data-face={face}>
              {Array.from({ length: 9 }, (_, cell) => (
                <span key={cell} className="flex">
                  {PIPS[face].includes(cell) && <span className="dice-pip" />}
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
