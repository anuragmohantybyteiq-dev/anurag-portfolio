import { useEffect, useRef } from 'react'

type ShardStyle = 'solid' | 'wire' | 'halftone' | 'nested'

interface AmbientTri {
  x: number
  y: number
  size: number
  angle: number
  stretch: number
  style: ShardStyle
  alpha: number
  wing: -1 | 1
}

interface GlitchShard {
  ox: number
  oy: number
  size: number
  angle: number
  stretch: number
  style: ShardStyle
  colorRole: 'accent' | 'echo' | 'contrast' | 'white'
  sliceOffsetX: number
  stepSeed: number
}

interface GlitchSlice {
  oy: number
  w: number
  h: number
  offsetX: number
  colorRole: 'accent' | 'echo' | 'contrast'
}

interface GlitchBurst {
  cx: number
  cy: number
  startTime: number
  duration: number
  shards: GlitchShard[]
  slices: GlitchSlice[]
  frameRateMs: number
  intensity: number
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

// Iconic Across the Spider-Verse dual-channel echo colors paired per accent theme
function getGlitchPalette(accentHex: string): {
  echo: [number, number, number]
  contrast: [number, number, number]
} {
  const lower = accentHex.trim().toLowerCase()
  if (lower === '#2563eb' || lower === '#3b82f6') {
    return { echo: [255, 42, 75], contrast: [56, 189, 248] } // Cobalt + crimson + cyan
  }
  if (lower === '#059669' || lower === '#10b981') {
    return { echo: [34, 211, 238], contrast: [251, 191, 36] } // Emerald + cyan + gold
  }
  if (lower === '#d97706' || lower === '#f59e0b') {
    return { echo: [14, 165, 233], contrast: [251, 113, 133] } // Amber + sky + coral
  }
  // Vermilion (classic Miles Morales crimson-orange + electric cyan + hot magenta/red)
  return { echo: [0, 229, 255], contrast: [255, 36, 78] }
}

// Deterministic pseudo-random helper for crisp stepped "on-twos" ATSV frame snaps
function hash(n: number): number {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123
  return s - Math.floor(s)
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

function drawHalftone(ctx: CanvasRenderingContext2D, size: number, color: string) {
  const step = 6.5
  const r = Math.max(0.9, size * 0.024)
  ctx.fillStyle = color
  const bound = size * 1.25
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

    let width = 0
    let height = 0
    let dpr = 1
    let rafId = 0
    let running = true
    let nextAutoBurstAt = 0

    let accentRgb: [number, number, number] = [255, 107, 43]
    let echoRgb: [number, number, number] = [0, 229, 255]
    let contrastRgb: [number, number, number] = [255, 36, 78]
    let isDark = false

    let ambientTris: AmbientTri[] = []
    let activeBursts: GlitchBurst[] = []

    const syncTheme = () => {
      const root = document.documentElement
      isDark = root.classList.contains('dark')
      const hex = (getComputedStyle(root).getPropertyValue('--theme-accent') || '#FF6B2B').trim()
      accentRgb = parseHexToRgb(hex)
      const pal = getGlitchPalette(hex)
      echoRgb = pal.echo
      contrastRgb = pal.contrast
    }

    const buildAmbient = () => {
      const count = width < 640 ? 6 : 12
      const styles: ShardStyle[] = ['wire', 'nested', 'halftone']
      ambientTris = Array.from({ length: count }, (_, i) => {
        const wing: -1 | 1 = i % 2 === 0 ? -1 : 1
        const x =
          wing === -1
            ? (0.03 + Math.random() * 0.16) * width
            : (0.81 + Math.random() * 0.16) * width
        const y = ((i + 0.45 + Math.random() * 0.5) / count) * height
        return {
          x,
          y,
          size: width < 640 ? 14 + Math.random() * 18 : 20 + Math.random() * 34,
          angle: Math.random() * Math.PI * 2,
          stretch: 1.15 + Math.random() * 0.55,
          style: styles[i % styles.length],
          alpha: width < 640 ? 0.14 : 0.20,
          wing,
        }
      })
    }

    const spawnBurst = (cx: number, cy: number, intensity = 1) => {
      const now = performance.now()
      const shardCount = Math.round((width < 640 ? 7 : 13) * intensity)
      const styles: ShardStyle[] = ['solid', 'solid', 'halftone', 'wire', 'nested']
      const roles: GlitchShard['colorRole'][] = ['accent', 'echo', 'contrast', 'white']

      const shards: GlitchShard[] = Array.from({ length: shardCount }, (_, i) => {
        const spread = (width < 640 ? 58 : 115) * intensity
        const angle = Math.random() * Math.PI * 2
        const dist = Math.pow(Math.random(), 0.72) * spread
        return {
          ox: Math.cos(angle) * dist,
          oy: Math.sin(angle) * dist * 0.8,
          size: (width < 640 ? 10 : 13) + Math.random() * (width < 640 ? 22 : 38),
          angle: Math.random() * Math.PI * 2,
          stretch: 1.2 + Math.random() * 0.9,
          style: styles[Math.floor(Math.random() * styles.length)],
          colorRole: roles[i % roles.length === 3 && Math.random() > 0.45 ? 0 : i % roles.length],
          sliceOffsetX: (Math.random() - 0.5) * 38,
          stepSeed: i * 17.3 + Math.random() * 100,
        }
      })

      const sliceCount = Math.round((width < 640 ? 3 : 6) * intensity)
      const sliceRoles: GlitchSlice['colorRole'][] = ['accent', 'echo', 'contrast']
      const slices: GlitchSlice[] = Array.from({ length: sliceCount }, (_, i) => ({
        oy: (Math.random() - 0.5) * (width < 640 ? 85 : 140),
        w: (width < 640 ? 60 : 95) + Math.random() * (width < 640 ? 80 : 165),
        h: 2 + Math.random() * 5.5,
        offsetX: (Math.random() - 0.5) * 70,
        colorRole: sliceRoles[i % sliceRoles.length],
      }))

      // Cap concurrent bursts so visuals stay crisp & controlled
      if (activeBursts.length >= 3) activeBursts.shift()
      activeBursts.push({
        cx,
        cy,
        startTime: now,
        duration: 320 + Math.random() * 160,
        shards,
        slices,
        frameRateMs: 58, // Stepped ~17fps -> snappy ATSV animation feel
        intensity,
      })
    }

    const pickEdgeOrigin = (): [number, number] => {
      // Keep bursts anchored along the outer wings & corners so center text stays crystal clear
      if (width < 640) {
        const edgeX = Math.random() < 0.5 ? width * (0.08 + Math.random() * 0.2) : width * (0.72 + Math.random() * 0.2)
        const edgeY = height * (0.12 + Math.random() * 0.76)
        return [edgeX, edgeY]
      }
      const leftSide = Math.random() < 0.5
      const x = leftSide
        ? width * (0.04 + Math.random() * 0.16)
        : width * (0.80 + Math.random() * 0.16)
      const y = height * (0.12 + Math.random() * 0.76)
      return [x, y]
    }

    const resize = () => {
      width = window.innerWidth
      height = window.innerHeight
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      buildAmbient()
    }

    const drawDotGrid = () => {
      const grid = 44
      const alpha = isDark ? 0.11 : 0.14
      ctx.fillStyle = isDark ? `rgba(161,161,170,${alpha})` : `rgba(113,113,122,${alpha})`
      for (let y = grid * 0.5; y < height; y += grid) {
        for (let x = grid * 0.5; x < width; x += grid) {
          ctx.fillRect(x - 0.75, y - 0.75, 1.5, 1.5)
        }
      }
    }

    const rgbForRole = (role: GlitchShard['colorRole']): [number, number, number] => {
      if (role === 'echo') return echoRgb
      if (role === 'contrast') return contrastRgb
      if (role === 'white') return isDark ? [244, 244, 245] : [24, 24, 27]
      return accentRgb
    }

    const drawAmbientTris = () => {
      const mult = isDark ? 1.15 : 0.9
      for (const t of ambientTris) {
        ctx.save()
        ctx.translate(t.x, t.y)
        ctx.rotate(t.angle)
        const a = t.alpha * mult

        // Subtle dual-channel echo on resting wing triangles
        ctx.save()
        ctx.translate(2.5, -1.5)
        traceTriangle(ctx, t.size, t.stretch)
        ctx.strokeStyle = `rgba(${echoRgb[0]},${echoRgb[1]},${echoRgb[2]},${a * 0.55})`
        ctx.lineWidth = 1
        ctx.stroke()
        ctx.restore()

        traceTriangle(ctx, t.size, t.stretch)
        if (t.style === 'halftone') {
          ctx.save()
          ctx.clip()
          drawHalftone(ctx, t.size, `rgba(${accentRgb[0]},${accentRgb[1]},${accentRgb[2]},${a * 0.85})`)
          ctx.restore()
          traceTriangle(ctx, t.size, t.stretch)
        }
        ctx.strokeStyle = `rgba(${accentRgb[0]},${accentRgb[1]},${accentRgb[2]},${a})`
        ctx.lineWidth = 1.15
        ctx.stroke()

        if (t.style === 'nested') {
          traceTriangle(ctx, t.size * 0.54, t.stretch)
          ctx.strokeStyle = `rgba(${contrastRgb[0]},${contrastRgb[1]},${contrastRgb[2]},${a * 0.72})`
          ctx.lineWidth = 0.95
          ctx.stroke()
        }
        ctx.restore()
      }
    }

    const drawBurst = (b: GlitchBurst, now: number) => {
      const elapsed = now - b.startTime
      const progress = Math.min(1, elapsed / b.duration)
      // Discrete stepped frame index ("on twos/threes" ATSV glitch stutter)
      const step = Math.floor(elapsed / b.frameRateMs)
      // Envelope snaps instantly in, stutters hard, then slices out
      const envelope = progress < 0.75 ? 1 : 1 - (progress - 0.75) / 0.25
      const stepFlicker = hash(step * 13.7 + b.cx) > 0.16 ? 1 : 0.45
      const masterAlpha = envelope * stepFlicker * (isDark ? 0.95 : 0.62)

      // 1. Razor-sharp horizontal chromatic tear slices (classic ATSV glitch bands)
      for (let i = 0; i < b.slices.length; i++) {
        const s = b.slices[i]
        const show = hash(step * 7.3 + i * 19.1) > 0.22
        if (!show) continue
        const jx = (hash(step * 3.1 + i * 11.7) - 0.5) * 44
        const jy = (hash(step * 5.9 + i * 2.3) - 0.5) * 14
        const [r, g, bl] = rgbForRole(s.colorRole)
        ctx.fillStyle = `rgba(${r},${g},${bl},${masterAlpha * (isDark ? 0.55 : 0.45)})`
        ctx.fillRect(b.cx + s.offsetX + jx - s.w * 0.5, b.cy + s.oy + jy, s.w, s.h)
      }

      // 2. Jagged shattering triangle polygon shards
      for (let i = 0; i < b.shards.length; i++) {
        const sh = b.shards[i]
        const visible = hash(step * 11.3 + sh.stepSeed) > 0.18
        if (!visible) continue

        const snapX = (hash(step * 4.7 + sh.stepSeed) - 0.5) * 24 + sh.sliceOffsetX * progress
        const snapY = (hash(step * 8.3 + sh.stepSeed) - 0.5) * 18
        const snapRot = (hash(step * 2.9 + sh.stepSeed) - 0.5) * 0.42
        const snapScale = 0.8 + hash(step * 6.1 + sh.stepSeed) * 0.45

        const x = b.cx + sh.ox + snapX
        const y = b.cy + sh.oy + snapY
        const [r, g, bl] = rgbForRole(sh.colorRole)

        ctx.save()
        ctx.translate(x, y)
        ctx.rotate(sh.angle + snapRot)
        ctx.scale(snapScale, snapScale)

        // Offset RGB double-vision echo behind shard
        const echoCol = sh.colorRole === 'echo' ? contrastRgb : echoRgb
        ctx.save()
        ctx.translate(5 * (step % 2 === 0 ? 1 : -1), -2)
        traceTriangle(ctx, sh.size, sh.stretch)
        ctx.strokeStyle = `rgba(${echoCol[0]},${echoCol[1]},${echoCol[2]},${masterAlpha * 0.72})`
        ctx.lineWidth = 1.6
        ctx.stroke()
        ctx.restore()

        traceTriangle(ctx, sh.size, sh.stretch)
        if (sh.style === 'solid') {
          ctx.fillStyle = `rgba(${r},${g},${bl},${masterAlpha * (isDark ? 0.72 : 0.54)})`
          ctx.fill()
        } else if (sh.style === 'halftone') {
          ctx.save()
          ctx.clip()
          drawHalftone(ctx, sh.size, `rgba(${r},${g},${bl},${masterAlpha * 0.9})`)
          ctx.restore()
          traceTriangle(ctx, sh.size, sh.stretch)
          ctx.strokeStyle = `rgba(${r},${g},${bl},${masterAlpha * 0.92})`
          ctx.lineWidth = 1.8
          ctx.stroke()
        } else if (sh.style === 'nested') {
          ctx.strokeStyle = `rgba(${r},${g},${bl},${masterAlpha * 0.92})`
          ctx.lineWidth = 1.8
          ctx.stroke()
          traceTriangle(ctx, sh.size * 0.5, sh.stretch)
          ctx.fillStyle = `rgba(${echoCol[0]},${echoCol[1]},${echoCol[2]},${masterAlpha * 0.72})`
          ctx.fill()
        } else {
          ctx.strokeStyle = `rgba(${r},${g},${bl},${masterAlpha * 0.95})`
          ctx.lineWidth = 2
          ctx.stroke()
        }

        ctx.restore()
      }
    }

    const render = (now: number) => {
      ctx.clearRect(0, 0, width, height)
      drawDotGrid()
      drawAmbientTris()

      if (!reducedMotion) {
        if (now >= nextAutoBurstAt) {
          const [x, y] = pickEdgeOrigin()
          spawnBurst(x, y, 0.9 + Math.random() * 0.25)
          // Occasionally fire a paired twin reality-tear on the opposite wing
          if (Math.random() < 0.35) {
            spawnBurst(width - x, Math.min(height * 0.88, Math.max(height * 0.12, y + (Math.random() - 0.5) * 160)), 0.72)
          }
          nextAutoBurstAt = now + 2600 + Math.random() * 2200
        }

        activeBursts = activeBursts.filter((b) => now - b.startTime < b.duration)
        for (const b of activeBursts) {
          drawBurst(b, now)
        }
      }
    }

    const tick = (now: number) => {
      if (!running || document.hidden) return
      render(now)
      rafId = window.requestAnimationFrame(tick)
    }

    // Trigger a sharp Spider-Verse glitch burst on background clicks
    const onPointerDown = (e: PointerEvent) => {
      if (reducedMotion) return
      const target = e.target as HTMLElement | null
      if (target && target.closest('a, button, input, textarea, [role="dialog"], [role="menu"]')) {
        return
      }
      spawnBurst(e.clientX, e.clientY, 0.85)
    }

    // Also allow theme switches / custom events to trigger a crisp glitch burst
    const onCustomGlitch = () => {
      if (reducedMotion) return
      const [x1, y1] = pickEdgeOrigin()
      spawnBurst(x1, y1, 1.05)
      spawnBurst(width - x1, height * 0.3 + Math.random() * height * 0.4, 0.8)
    }

    const onVisibilityChange = () => {
      if (reducedMotion) return
      if (document.hidden) {
        window.cancelAnimationFrame(rafId)
      } else {
        syncTheme()
        nextAutoBurstAt = performance.now() + 900
        rafId = window.requestAnimationFrame(tick)
      }
    }

    const themeObserver = new MutationObserver(() => {
      syncTheme()
      if (reducedMotion) {
        render(0)
      } else {
        // Switching light/dark or accent triggers an authentic Spider-Verse dimension-shift burst
        onCustomGlitch()
      }
    })
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class', 'data-accent'],
    })

    syncTheme()
    resize()
    render(performance.now())

    window.addEventListener('resize', resize, { passive: true })
    window.addEventListener('pointerdown', onPointerDown, { passive: true })
    window.addEventListener('portfolio:glitch', onCustomGlitch)
    document.addEventListener('visibilitychange', onVisibilityChange)

    if (!reducedMotion) {
      // Fire a brief welcoming glitch burst right after load so users immediately see the effect!
      const [ix, iy] = pickEdgeOrigin()
      spawnBurst(ix, iy, 0.95)
      nextAutoBurstAt = performance.now() + 2400
      rafId = window.requestAnimationFrame(tick)
    }

    return () => {
      running = false
      window.cancelAnimationFrame(rafId)
      themeObserver.disconnect()
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('portfolio:glitch', onCustomGlitch)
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
