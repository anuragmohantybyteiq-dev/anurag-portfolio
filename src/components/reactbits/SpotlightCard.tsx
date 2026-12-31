import {
  useEffect,
  useRef,
  type CSSProperties,
  type HTMLAttributes,
  type ReactNode,
} from 'react';
import { usePrefersReducedMotion } from './usePrefersReducedMotion';

export interface SpotlightCardProps extends HTMLAttributes<HTMLElement> {
  as?: 'div' | 'article';
  spotlightColor?: string;
  intensity?: number;
  spotlightSize?: number;
  softness?: number;
  shape?: 'circle' | 'beam';
  borderGlow?: number;
  proximity?: number;
  smoothing?: number;
  ambient?: boolean;
  flare?: boolean;
  grain?: boolean;
  theme?: 'dark' | 'light' | 'auto';
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
}

export function SpotlightCard({
  as = 'div',
  spotlightColor = '#FF6B2B',
  intensity = 0.1,
  spotlightSize = 260,
  softness = 0.7,
  shape = 'circle',
  borderGlow = 0.4,
  proximity = 64,
  smoothing = 0.14,
  ambient = false,
  flare = false,
  grain = false,
  theme = 'auto',
  className = '',
  style,
  children,
  ...rest
}: SpotlightCardProps) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const cardRef = useRef<HTMLElement | null>(null);
  const fillRef = useRef<HTMLDivElement | null>(null);
  const edgeRef = useRef<HTMLDivElement | null>(null);
  const flareRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const card = cardRef.current;
    const fill = fillRef.current;
    const edge = edgeRef.current;
    if (!card || !fill || !edge || prefersReducedMotion) {
      return;
    }

    if (typeof window === 'undefined' || window.matchMedia('(pointer: coarse)').matches) {
      return;
    }

    let rafId: number | null = null;
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let targetAlpha = ambient ? 0.35 : 0;
    let currentAlpha = targetAlpha;
    let initialized = false;

    const clampedSize = Math.max(80, spotlightSize);
    const clampedSoftness = Math.max(0.2, Math.min(1, softness));
    const clampedIntensity = Math.max(0, Math.min(1, intensity));
    const clampedBorder = Math.max(0, Math.min(1, borderGlow));
    const lerp = Math.max(0.04, Math.min(0.45, smoothing));
    const innerStop = Math.round((1 - clampedSoftness) * 35);
    const outerStop = Math.round(70 + clampedSoftness * 30);

    const buildGradient = (x: number, y: number, alpha: number, isBorder: boolean) => {
      const pct = (alpha * (isBorder ? clampedBorder : clampedIntensity) * 100).toFixed(2);
      const radiusExpr =
        shape === 'beam'
          ? `${Math.round(clampedSize * 1.45)}px ${Math.round(clampedSize * 0.55)}px`
          : `${clampedSize}px ${clampedSize}px`;
      return `radial-gradient(${radiusExpr} at ${x.toFixed(1)}px ${y.toFixed(1)}px, color-mix(in srgb, ${spotlightColor} ${pct}%, transparent) ${innerStop}%, transparent ${outerStop}%)`;
    };

    const paint = () => {
      fill.style.backgroundImage = buildGradient(currentX, currentY, currentAlpha, false);
      edge.style.backgroundImage = buildGradient(currentX, currentY, currentAlpha, true);
      if (flareRef.current && flare) {
        const corePct = (currentAlpha * Math.min(0.4, clampedIntensity * 1.5) * 100).toFixed(2);
        flareRef.current.style.backgroundImage = `radial-gradient(${Math.round(clampedSize * 0.35)}px circle at ${currentX.toFixed(1)}px ${currentY.toFixed(1)}px, color-mix(in srgb, ${spotlightColor} ${corePct}%, transparent), transparent 70%)`;
      }
    };

    const step = () => {
      currentX += (targetX - currentX) * lerp;
      currentY += (targetY - currentY) * lerp;
      currentAlpha += (targetAlpha - currentAlpha) * lerp;

      paint();

      const dx = Math.abs(targetX - currentX);
      const dy = Math.abs(targetY - currentY);
      const da = Math.abs(targetAlpha - currentAlpha);

      if (dx > 0.25 || dy > 0.25 || da > 0.005) {
        rafId = requestAnimationFrame(step);
      } else {
        currentX = targetX;
        currentY = targetY;
        currentAlpha = targetAlpha;
        paint();
        rafId = null;
      }
    };

    const ensureLoop = () => {
      if (rafId === null) {
        rafId = requestAnimationFrame(step);
      }
    };

    const handlePointerMove = (event: PointerEvent) => {
      const rect = card.getBoundingClientRect();
      const pad = Math.max(0, proximity);
      const inside =
        event.clientX >= rect.left - pad &&
        event.clientX <= rect.right + pad &&
        event.clientY >= rect.top - pad &&
        event.clientY <= rect.bottom + pad;

      if (inside) {
        const localX = event.clientX - rect.left;
        const localY = event.clientY - rect.top;
        if (!initialized) {
          currentX = localX;
          currentY = localY;
          initialized = true;
        }
        targetX = localX;
        targetY = localY;
        targetAlpha = 1;
        ensureLoop();
      } else if (targetAlpha !== (ambient ? 0.35 : 0)) {
        targetAlpha = ambient ? 0.35 : 0;
        ensureLoop();
      }
    };

    const handleWindowLeave = () => {
      targetAlpha = ambient ? 0.35 : 0;
      ensureLoop();
    };

    if (ambient) {
      const rect = card.getBoundingClientRect();
      currentX = rect.width * 0.5;
      currentY = rect.height * 0.25;
      targetX = currentX;
      targetY = currentY;
      paint();
    }

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('mouseleave', handleWindowLeave);

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('mouseleave', handleWindowLeave);
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
      }
    };
  }, [
    prefersReducedMotion,
    spotlightColor,
    intensity,
    spotlightSize,
    softness,
    shape,
    borderGlow,
    proximity,
    smoothing,
    ambient,
    flare,
  ]);

  const setRef = (node: HTMLElement | null) => {
    cardRef.current = node;
  };

  const borderMaskStyle: CSSProperties = {
    padding: '1px',
    WebkitMask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
    WebkitMaskComposite: 'xor',
    mask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
    maskComposite: 'exclude',
  };

  const overlays = (
    <>
      <div
        ref={fillRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 rounded-[inherit]"
      />
      {flare ? (
        <div
          ref={flareRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 rounded-[inherit]"
        />
      ) : null}
      {grain ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 rounded-[inherit] opacity-[0.04]"
          style={{
            backgroundImage:
              "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 120 120' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
          }}
        />
      ) : null}
      {borderGlow > 0 ? (
        <div
          ref={edgeRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 rounded-[inherit]"
          style={borderMaskStyle}
        />
      ) : null}
    </>
  );

  const sharedClass = `relative isolate overflow-hidden ${className}`.trim();
  const dataTheme = theme === 'auto' ? undefined : theme;

  if (as === 'article') {
    return (
      <article ref={setRef} data-spotlight-theme={dataTheme} className={sharedClass} style={style} {...rest}>
        {overlays}
        {children}
      </article>
    );
  }

  return (
    <div ref={setRef} data-spotlight-theme={dataTheme} className={sharedClass} style={style} {...rest}>
      {overlays}
      {children}
    </div>
  );
}
