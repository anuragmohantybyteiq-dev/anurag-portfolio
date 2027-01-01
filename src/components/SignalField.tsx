import { useEffect, useRef } from 'react'

interface Pulse {
  horizontal: boolean
  track: number
  pos: number
  dir: 1 | -1
  speed: number
  length: number
  alpha: number
}

function parseHexToRgb(hex: string): [number, number, number] {
  const clean = hex.trim().replace('#', '')
  if (clean.length === 3) {
    return [
      parseInt(clean[0] + clean[0], 16),
      parseInt(clean[1] + clean[1], 16),
      parseInt(clean[2] + clean[2], 16),
    ]
  }
  if (clean.length === 6) {
    return [
      parseInt(clean.slice(0, 2), 16),
      parseInt(clean.slice(2, 4), 16),
      parseInt(clean.slice(4, 6), 16),
    ]
  }
  return [255, 107, 43]
}

const GRID = 40
const PULSE_COUNT = 10

export function SignalField() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const coarsePointer = window.matchMedia('(pointer: coarse)').matches

    let width = 0
    let height = 0
    let dpr = 1
    let rafId = 0
    let running = true
    let pointerX = -9999
    let pointerY = -9999

    let accentRgb: [number, number, number] = [255, 107, 43]
    let isDark = false

    const syncTheme = () => {
      const root = document.documentElement
      isDark = root.classList.contains('dark')
      const hex = getComputedStyle(root).getPropertyValue('--theme-accent') || '#FF6B2B'
      accentRgb = parseHexToRgb(hex)
    }

    const createPulse = (randomPos = true): Pulse => {
      const horizontal = Math.random() > 0.45
      const maxTrack = horizontal
        ? Math.max(1, Math.floor(height / GRID))
        : Math.max(1, Math.floor(width / GRID))
      const track = Math.floor(Math.random() * maxTrack) * GRID
      const dir: 1 | -1 = Math.random() > 0.5 ? 1 : -1
      const span = horizontal ? width : height
      const length = 70 + Math.random() * 90
      return {
        horizontal,
        track,
        pos: randomPos ? Math.random() * (span + length) - length : dir === 1 ? -length : span + length,
        dir,
        speed: 0.45 + Math.random() * 0.65,
        length,
        alpha: 0.16 + Math.random() * 0.22,
      }
    }

    let pulses: Pulse[] = []

    const resize = () => {
      width = window.innerWidth
      height = window.innerHeight
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      pulses = Array.from({ length: PULSE_COUNT }, () => createPulse(true))
    }

    const drawStaticDots = () => {
      ctx.clearRect(0, 0, width, height)
      const baseAlpha = isDark ? 0.16 : 0.22
      const dotColor = isDark ? `rgba(161, 161, 170, ${baseAlpha})` : `rgba(113, 113, 122, ${baseAlpha})`
      const [ar, ag, ab] = accentRgb
      const influence = 148
      const influenceSq = influence * influence

      for (let y = GRID * 0.5; y < height; y += GRID) {
        for (let x = GRID * 0.5; x < width; x += GRID) {
          const dx = x - pointerX
          const dy = y - pointerY
          const distSq = dx * dx + dy * dy

          if (!coarsePointer && distSq < influenceSq) {
            const t = 1 - Math.sqrt(distSq) / influence
            const ease = t * t
            ctx.fillStyle = `rgba(${ar}, ${ag}, ${ab}, ${baseAlpha + ease * (isDark ? 0.58 : 0.46)})`
            ctx.beginPath()
            ctx.arc(x, y, 1.05 + ease * 1.45, 0, Math.PI * 2)
            ctx.fill()
          } else {
            ctx.fillStyle = dotColor
            ctx.fillRect(x - 0.85, y - 0.85, 1.7, 1.7)
          }
        }
      }
    }

    const drawPulses = () => {
      const [ar, ag, ab] = accentRgb
      const mult = isDark ? 1.25 : 0.85

      for (let i = 0; i < pulses.length; i++) {
        const p = pulses[i]
        p.pos += p.speed * p.dir

        const span = p.horizontal ? width : height
        if ((p.dir === 1 && p.pos > span + p.length) || (p.dir === -1 && p.pos < -p.length)) {
          pulses[i] = createPulse(false)
          continue
        }

        const alpha = p.alpha * mult
        if (p.horizontal) {
          const y = p.track + GRID * 0.5
          const xStart = p.dir === 1 ? p.pos - p.length : p.pos + p.length
          const xEnd = p.pos
          const grad = ctx.createLinearGradient(xStart, y, xEnd, y)
          grad.addColorStop(0, `rgba(${ar}, ${ag}, ${ab}, 0)`)
          grad.addColorStop(0.82, `rgba(${ar}, ${ag}, ${ab}, ${alpha})`)
          grad.addColorStop(1, `rgba(${ar}, ${ag}, ${ab}, ${Math.min(0.85, alpha * 1.6)})`)

          ctx.strokeStyle = grad
          ctx.lineWidth = 1.25
          ctx.beginPath()
          ctx.moveTo(xStart, y)
          ctx.lineTo(xEnd, y)
          ctx.stroke()

          ctx.fillStyle = `rgba(${ar}, ${ag}, ${ab}, ${Math.min(0.9, alpha * 1.8)})`
          ctx.beginPath()
          ctx.arc(xEnd, y, 2, 0, Math.PI * 2)
          ctx.fill()
        } else {
          const x = p.track + GRID * 0.5
          const yStart = p.dir === 1 ? p.pos - p.length : p.pos + p.length
          const yEnd = p.pos
          const grad = ctx.createLinearGradient(x, yStart, x, yEnd)
          grad.addColorStop(0, `rgba(${ar}, ${ag}, ${ab}, 0)`)
          grad.addColorStop(0.82, `rgba(${ar}, ${ag}, ${ab}, ${alpha})`)
          grad.addColorStop(1, `rgba(${ar}, ${ag}, ${ab}, ${Math.min(0.85, alpha * 1.6)})`)

          ctx.strokeStyle = grad
          ctx.lineWidth = 1.25
          ctx.beginPath()
          ctx.moveTo(x, yStart)
          ctx.lineTo(x, yEnd)
          ctx.stroke()

          ctx.fillStyle = `rgba(${ar}, ${ag}, ${ab}, ${Math.min(0.9, alpha * 1.8)})`
          ctx.beginPath()
          ctx.arc(x, yEnd, 2, 0, Math.PI * 2)
          ctx.fill()
        }
      }
    }

    const tick = () => {
      if (!running || document.hidden) return
      drawStaticDots()
      drawPulses()
      rafId = window.requestAnimationFrame(tick)
    }

    const onPointerMove = (e: PointerEvent) => {
      pointerX = e.clientX
      pointerY = e.clientY
    }

    const onPointerLeave = () => {
      pointerX = -9999
      pointerY = -9999
    }

    const onVisibilityChange = () => {
      if (reducedMotion) return
      if (document.hidden) {
        window.cancelAnimationFrame(rafId)
      } else {
        syncTheme()
        rafId = window.requestAnimationFrame(tick)
      }
    }

    const themeObserver = new MutationObserver(() => {
      syncTheme()
      if (reducedMotion) drawStaticDots()
    })
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class', 'data-accent'],
    })

    syncTheme()
    resize()
    drawStaticDots()

    window.addEventListener('resize', resize, { passive: true })
    if (!coarsePointer) {
      window.addEventListener('pointermove', onPointerMove, { passive: true })
      document.addEventListener('pointerleave', onPointerLeave)
    }
    document.addEventListener('visibilitychange', onVisibilityChange)

    if (!reducedMotion) {
      rafId = window.requestAnimationFrame(tick)
    }

    return () => {
      running = false
      window.cancelAnimationFrame(rafId)
      themeObserver.disconnect()
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onPointerMove)
      document.removeEventListener('pointerleave', onPointerLeave)
      document.removeEventListener('visibilitychange', onVisibilityChange)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none"
    />
  )
}
