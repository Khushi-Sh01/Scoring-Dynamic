import { useEffect, useRef } from 'react'
import { useReducedMotion } from '@/hooks/useReducedMotion'

const COLORS = ['#D7263D', '#13A05A', '#2857D9', '#FFC21A', '#F2B705', '#FFFDF8']

interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  size: number
  rotation: number
  spin: number
  tilt: number
  shape: 'rect' | 'circle' | 'star'
  color: string
}

function drawStar(ctx: CanvasRenderingContext2D, r: number) {
  ctx.beginPath()
  for (let i = 0; i < 10; i++) {
    const radius = i % 2 === 0 ? r : r * 0.45
    const angle = (Math.PI / 5) * i - Math.PI / 2
    ctx.lineTo(Math.cos(angle) * radius, Math.sin(angle) * radius)
  }
  ctx.closePath()
  ctx.fill()
}

/** Two confetti cannons fire from the bottom corners each time `burst` increments. */
export default function Confetti({ burst }: { burst: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const reduced = useReducedMotion()

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!burst || reduced || !canvas || !ctx) return

    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const w = window.innerWidth
    const h = window.innerHeight
    canvas.width = w * dpr
    canvas.height = h * dpr
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

    const make = (fromLeft: boolean): Particle => {
      const angle = (fromLeft ? -60 : -120) * (Math.PI / 180) + (Math.random() - 0.5) * 0.7
      const speed = 11 + Math.random() * 11
      const r = Math.random()
      return {
        x: fromLeft ? w * 0.06 : w * 0.94,
        y: h * 0.92,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: 6 + Math.random() * 7,
        rotation: Math.random() * Math.PI,
        spin: (Math.random() - 0.5) * 0.35,
        tilt: Math.random() * Math.PI,
        shape: r < 0.18 ? 'star' : r < 0.6 ? 'rect' : 'circle',
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
      }
    }
    const particles = Array.from({ length: 170 }, (_, i) => make(i % 2 === 0))
    const start = performance.now()
    let frame = 0

    const tick = (now: number) => {
      const elapsed = now - start
      ctx.clearRect(0, 0, w, h)
      const fade = elapsed > 2400 ? Math.max(0, 1 - (elapsed - 2400) / 800) : 1
      for (const p of particles) {
        p.vx *= 0.985
        p.vy = p.vy * 0.985 + 0.3
        p.x += p.vx
        p.y += p.vy
        p.rotation += p.spin
        p.tilt += 0.12
        ctx.save()
        ctx.globalAlpha = fade
        ctx.translate(p.x, p.y)
        ctx.rotate(p.rotation)
        ctx.fillStyle = p.color
        ctx.strokeStyle = '#1F1A2E'
        ctx.lineWidth = 1.2
        if (p.shape === 'rect') {
          const squash = Math.abs(Math.cos(p.tilt))
          ctx.fillRect(-p.size / 2, (-p.size / 2) * squash, p.size, p.size * 0.6 * squash + 1)
        } else if (p.shape === 'circle') {
          ctx.beginPath()
          ctx.arc(0, 0, p.size / 2.4, 0, Math.PI * 2)
          ctx.fill()
          ctx.stroke()
        } else {
          drawStar(ctx, p.size * 0.75)
        }
        ctx.restore()
      }
      if (elapsed < 3200) frame = requestAnimationFrame(tick)
      else ctx.clearRect(0, 0, w, h)
    }
    frame = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(frame)
      ctx.clearRect(0, 0, w, h)
    }
  }, [burst, reduced])

  return <canvas ref={canvasRef} className="pointer-events-none fixed inset-0 z-[70] h-full w-full" aria-hidden="true" />
}
