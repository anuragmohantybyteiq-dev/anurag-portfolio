import { useEffect, useRef } from 'react'

type TriangleStyle = 'wireframe' | 'halftone' | 'nested' | 'prism'

interface Triangle {
  x: number
  y: number
  vx: number
  vy: number
  size: number
  angle: number
  vAngle: number
  stretch: number
  depth: number
  style: TriangleStyle
  accented: boolean
  chromatic: boolean
  alpha: number
  phase: number
  edgeBias: number
}

interface Slash {
  x: number
  y: number
  angle: number
  speed: number
  length: number
  alpha: number
  accented: boolean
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

// Subtle Spider-Verse chromatic echo hue paired per accent palette
function getEchoRgb(accentHex: string): [number, number, number] {
  const lower = accentHex.trim().toLowerCase()
  if (lower === '#2563eb' || lower === '#3b82f6') return [239, 68, 68] // Cobalt -> crimson echo
  if (lower === '#059669' || lower === '#10b981') return [56, 189, 248] // Emerald -> cyan echo
  if (lower === '#d97706' || lower === '#f59e0b') return [14, 165, 233] // Amber -> sky echo
  return [0, 194, 255] // Vermilion -> classic Spider-Verse cyan-blue echo
}

function traceTriangle(
  ctx: CanvasRenderingContext2D,
  size: number,
  stretch: number,
) {
  const a0 = -Math.PI / 2
  const a1 = a0 + (Math.PI * 2) / 3
  const a2 = a0 + (Math.PI * 4) / 3
  ctx.beginPath()
  ctx.moveTo(Math.cos(a0) * size * stretch, Math.sin(a0) * size)
  ctx.lineTo(Math.cos(a1) * size, Math.sin(a1) * size)
  ctx.lineTo(Math.cos(a2) * size, Math.sin(a2) * size)
  ctx.closePath()
}

function drawHalftonePattern(
  ctx: CanvasRenderingContext2D,
  size: number,
  color: string,
) {
  const step = 7
  const r = Math.max(0.8, size * 0.018)
  ctx.fillStyle = color
  const bound = size * 1.15
  for (let y = -bound; y <= bound; y += step) {
    const offset = ((Math.round(y / step) & 1) * step) / 2
    for (let x = -bound; x <= bound; x += step) {
      ctx.beginPath()
      ctx.arc(x + offset, y, r, 0, Math.PI * 2)
      ctx.fill()
    }
  }
}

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
    let frameCount = 0

    let accentHex = '#FF6B2B'
    let accentRgb: [number, number, number] = [255, 107, 43]
    let echoRgb: [number, number, number] = [0, 194, 255]
    let isDark = false

    const syncTheme = () => {
      const root = document.documentElement
      isDark = root.classList.contains('dark')
      accentHex = (getComputedStyle(root).getPropertyValue('--theme-accent') || '#FF6B2B').trim()
      accentRgb = parseHexToRgb(accentHex)
      echoRgb = getEchoRgb(accentHex)
    }

    const styles: TriangleStyle[] = ['wireframe', 'wireframe', 'nested', 'halftone', 'prism']

    const createTriangle = (i: number, total: number): Triangle => {
      const depth = 0.35 + Math.random() * 0.65
      // Bias ~68% of triangles toward outer viewport wings to keep center text super clean
      const edgeBias = Math.random() < 0.68 ? (Math.random() < 0.5 ? -1 : 1) : 0
      let x = Math.random() * width
      if (edgeBias === -1) x = Math.random() * width * 0.28
      if (edgeBias === 1) x = width * (0.72 + Math.random() * 0.28)
      const y = ((i + Math.random() * 0.85) / total) * height

      const size = (18 + Math.random() * 52) * depth + (Math.random() < 0.16 ? 26 : 0)
      const speed = (0.12 + Math.random() * 0.26) * depth
      const angleDir = Math.random() * Math.PI * 2
      const style = styles[Math.floor(Math.random() * styles.length)]
      const accented = Math.random() < 0.55
      const chromatic = style === 'nested' || (accented && Math.random() < 0.42)

      return {
        x,
        y,
        vx: Math.cos(angleDir) * speed,
        vy: Math.sin(angleDir) * speed,
        size,
        angle: Math.random() * Math.PI * 2,
        vAngle: (Math.random() - 0.5) * 0.0045 * (1.2 - depth * 0.5),
        stretch: Math.random() < 0.45 ? 1.25 + Math.random() * 0.45 : 1,
        depth,
        style,
        accented,
        chromatic,
        alpha: (0.16 + Math.random() * 0.22) * (0.7 + depth * 0.4),
        phase: Math.random() * Math.PI * 2,
        edgeBias,
      }
    }

    const createSlash = (randomStart = true): Slash => {
      const goingRight = Math.random() < 0.5
      // Crisp 30° / -30° Spider-Verse comic diagonal vectors
      const angle = (goingRight ? 1 : -1) * (Math.PI / 6 + (Math.random() - 0.5) * 0.14)
      const length = 90 + Math.random() * 110
      return {
        x: randomStart
          ? Math.random() * width
          : goingRight
            ? -length
            : width + length,
        y: Math.random() * height,
        angle,
        speed: 1.6 + Math.random() * 1.4,
        length,
        alpha: 0.11 + Math.random() * 0.14,
        accented: Math.random() < 0.72,
      }
    }

    let triangles: Triangle[] = []
    let slashes: Slash[] = []

    const resize = () => {
      width = window.innerWidth
      height = window.innerHeight
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      const count = width < 640 ? 14 : 26
      triangles = Array.from({ length: count }, (_, i) => createTriangle(i, count))
      slashes = Array.from({ length: width < 640 ? 3 : 6 }, () => createSlash(true))
    }

    const drawSubtleDotMatrix = () => {
      const grid = 44
      const alpha = isDark ? 0.10 : 0.14
      ctx.fillStyle = isDark ? `rgba(161,161,170,${alpha})` : `rgba(113,113,122,${alpha})`
      for (let y = grid * 0.5; y < height; y += grid) {
        for (let x = grid * 0.5; x < width; x += grid) {
          ctx.fillRect(x - 0.75, y - 0.75, 1.5, 1.5)
        }
      }
    }

    const drawSlashes = () => {
      const [ar, ag, ab] = accentRgb
      const [er, eg, eb] = echoRgb
      const mult = isDark ? 1.3 : 0.85

      for (let i = 0; i < slashes.length; i++) {
        const s = slashes[i]
        const dx = Math.cos(s.angle) * s.speed
        const dy = Math.sin(s.angle) * s.speed
        s.x += dx
        s.y += dy

        if (
          s.x < -s.length - 80 ||
          s.x > width + s.length + 80 ||
          s.y < -s.length - 80 ||
          s.y > height + s.length + 80
        ) {
          slashes[i] = createSlash(false)
          continue
        }

        const xEnd = s.x + Math.cos(s.angle) * s.length
        const yEnd = s.y + Math.sin(s.angle) * s.length
        const [r, g, b] = s.accented ? [ar, ag, ab] : [er, eg, eb]
        const grad = ctx.createLinearGradient(s.x, s.y, xEnd, yEnd)
        grad.addColorStop(0, `rgba(${r},${g},${b},0)`)
        grad.addColorStop(0.75, `rgba(${r},${g},${b},${s.alpha * mult})`)
        grad.addColorStop(1, `rgba(${r},${g},${b},0)`)

        ctx.strokeStyle = grad
        ctx.lineWidth = 1.4
        ctx.beginPath()
        ctx.moveTo(s.x, s.y)
        ctx.lineTo(xEnd, yEnd)
        ctx.stroke()
      }
    }

    const drawTriangleConnections = (accentedPts: { x: number; y: number; near: number }[]) => {
      const [ar, ag, ab] = accentRgb
      const maxDist = 175
      const maxDistSq = maxDist * maxDist

      for (let i = 0; i < accentedPts.length; i++) {
        for (let j = i + 1; j < accentedPts.length; j++) {
          const p1 = accentedPts[i]
          const p2 = accentedPts[j]
          const dx = p1.x - p2.x
          const dy = p1.y - p2.y
          const dSq = dx * dx + dy * dy
          if (dSq < maxDistSq) {
            const distRatio = 1 - Math.sqrt(dSq) / maxDist
            const boost = Math.max(p1.near, p2.near)
            const alpha = distRatio * (0.06 + boost * (isDark ? 0.24 : 0.16))
            if (alpha < 0.02) continue
            ctx.strokeStyle = `rgba(${ar},${ag},${ab},${alpha})`
            ctx.lineWidth = 0.8 + boost * 0.6
            ctx.beginPath()
            ctx.moveTo(p1.x, p1.y)
            ctx.lineTo(p2.x, p2.y)
            ctx.stroke()
          }
        }
      }
    }

    const drawTriangle = (t: Triangle, time: number, animate: boolean) => {
      const [ar, ag, ab] = accentRgb
      const [er, eg, eb] = echoRgb
      const neutralRgb: [number, number, number] = isDark ? [161, 161, 170] : [82, 82, 91]

      let hover = 0
      if (!coarsePointer && pointerX > -1000) {
        const pdx = t.x - pointerX
        const pdy = t.y - pointerY
        const pDist = Math.hypot(pdx, pdy)
        const radius = 210
        if (pDist < radius) {
          hover = Math.pow(1 - pDist / radius, 1.8)
          if (animate && pDist > 1) {
            // Subtle magnetic drift away from cursor so shards react dynamically
            t.x += (pdx / pDist) * hover * 0.35 * t.depth
            t.y += (pdy / pDist) * hover * 0.35 * t.depth
          }
        }
      }

      const centerFade = Math.abs(t.x - width * 0.5) / (width * 0.5)
      // Gently calm triangles passing directly behind central reading column (and on narrow mobile)
      const readabilityFactor = width < 640 ? 0.50 : 0.42 + centerFade * 0.78
      const baseAlpha =
        t.alpha * readabilityFactor * (isDark ? 1.32 : 1.08) +
        hover * (isDark ? 0.34 : 0.26)
      const scalePulse = animate ? 1 + Math.sin(time * 0.0012 + t.phase) * 0.045 : 1

      // Iconic subtle Spider-Verse "on-twos" micro chromatic shift
      const jitterX = animate && t.chromatic ? Math.sin(Math.floor(frameCount / 6) * 1.7 + t.phase) * 1.1 : 0
      const jitterY = animate && t.chromatic ? Math.cos(Math.floor(frameCount / 6) * 2.1 + t.phase) * 1.1 : 0

      const primaryRgb = t.accented || hover > 0.25 ? [ar, ag, ab] : neutralRgb

      ctx.save()
      ctx.translate(t.x, t.y)
      ctx.rotate(t.angle + hover * 0.28)
      ctx.scale(scalePulse, scalePulse)

      // 1. Chromatic split echo (cyan/complementary offset outline)
      if (t.chromatic) {
        ctx.save()
        ctx.translate(3 + jitterX, -2 + jitterY)
        traceTriangle(ctx, t.size, t.stretch)
        ctx.strokeStyle = `rgba(${er},${eg},${eb},${Math.min(0.6, baseAlpha * 0.78)})`
        ctx.lineWidth = 1.15
        ctx.stroke()
        ctx.restore()

        ctx.save()
        ctx.translate(-2 - jitterX * 0.5, 2 - jitterY * 0.5)
        traceTriangle(ctx, t.size, t.stretch)
        ctx.strokeStyle = `rgba(${ar},${ag},${ab},${Math.min(0.55, baseAlpha * 0.65)})`
        ctx.lineWidth = 1
        ctx.stroke()
        ctx.restore()
      }

      // 2. Main triangle style
      traceTriangle(ctx, t.size, t.stretch)

      if (t.style === 'prism') {
        const grad = ctx.createLinearGradient(-t.size, -t.size, t.size, t.size)
        grad.addColorStop(0, `rgba(${primaryRgb[0]},${primaryRgb[1]},${primaryRgb[2]},${baseAlpha * 0.34})`)
        grad.addColorStop(1, `rgba(${er},${eg},${eb},${baseAlpha * 0.08})`)
        ctx.fillStyle = grad
        ctx.fill()
        ctx.strokeStyle = `rgba(${primaryRgb[0]},${primaryRgb[1]},${primaryRgb[2]},${Math.min(0.7, baseAlpha * 1.1)})`
        ctx.lineWidth = 1.25
        ctx.stroke()
      } else if (t.style === 'halftone') {
        ctx.save()
        ctx.clip()
        drawHalftonePattern(
          ctx,
          t.size,
          `rgba(${primaryRgb[0]},${primaryRgb[1]},${primaryRgb[2]},${Math.min(0.65, baseAlpha * 0.95)})`,
        )
        ctx.restore()
        traceTriangle(ctx, t.size, t.stretch)
        ctx.strokeStyle = `rgba(${primaryRgb[0]},${primaryRgb[1]},${primaryRgb[2]},${Math.min(0.75, baseAlpha * 1.15)})`
        ctx.lineWidth = 1.35
        ctx.stroke()
      } else if (t.style === 'nested') {
        ctx.strokeStyle = `rgba(${primaryRgb[0]},${primaryRgb[1]},${primaryRgb[2]},${Math.min(0.75, baseAlpha * 1.15)})`
        ctx.lineWidth = 1.3
        ctx.stroke()

        traceTriangle(ctx, t.size * 0.56, t.stretch)
        ctx.strokeStyle = `rgba(${ar},${ag},${ab},${Math.min(0.75, baseAlpha * 0.95)})`
        ctx.lineWidth = 1.05
        ctx.stroke()

        // Inner inverted triangle accent
        ctx.save()
        ctx.rotate(Math.PI)
        traceTriangle(ctx, t.size * 0.28, 1)
        ctx.fillStyle = `rgba(${ar},${ag},${ab},${Math.min(0.55, baseAlpha * 0.72)})`
        ctx.fill()
        ctx.restore()
      } else {
        // Crisp comic wireframe with bold vertex ticks
        ctx.strokeStyle = `rgba(${primaryRgb[0]},${primaryRgb[1]},${primaryRgb[2]},${Math.min(0.72, baseAlpha * 1.1)})`
        ctx.lineWidth = 1.2
        ctx.stroke()

        ctx.fillStyle = `rgba(${ar},${ag},${ab},${Math.min(0.85, baseAlpha * 1.3)})`
        const a0 = -Math.PI / 2
        for (let k = 0; k < 3; k++) {
          const ang = a0 + (k * Math.PI * 2) / 3
          const vx = Math.cos(ang) * t.size * (k === 0 ? t.stretch : 1)
          const vy = Math.sin(ang) * t.size
          ctx.beginPath()
          ctx.arc(vx, vy, 1.6 + hover * 1.1, 0, Math.PI * 2)
          ctx.fill()
        }
      }

      ctx.restore()
      return hover
    }

    const renderFrame = (time: number, animate: boolean) => {
      ctx.clearRect(0, 0, width, height)
      drawSubtleDotMatrix()

      if (animate) {
        drawSlashes()
      }

      const accentedPts: { x: number; y: number; near: number }[] = []

      for (let i = 0; i < triangles.length; i++) {
        const t = triangles[i]
        if (animate) {
          t.x += t.vx
          t.y += t.vy
          t.angle += t.vAngle

          const margin = t.size * 1.8
          if (t.x < -margin) t.x = width + margin
          if (t.x > width + margin) t.x = -margin
          if (t.y < -margin) t.y = height + margin
          if (t.y > height + margin) t.y = -margin
        }

        const near = drawTriangle(t, time, animate)
        if (t.accented || near > 0.15) {
          accentedPts.push({ x: t.x, y: t.y, near })
        }
      }

      drawTriangleConnections(accentedPts)
    }

    const tick = (time: number) => {
      if (!running || document.hidden) return
      frameCount++
      renderFrame(time, true)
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
      if (reducedMotion) renderFrame(0, false)
    })
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class', 'data-accent'],
    })

    syncTheme()
    resize()
    renderFrame(0, false)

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
