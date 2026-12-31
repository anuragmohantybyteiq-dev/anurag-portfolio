import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from 'react';
import { usePrefersReducedMotion } from './usePrefersReducedMotion';

export interface GlareHoverProps {
  width?: string | number;
  height?: string | number;
  background?: string;
  borderRadius?: string;
  borderColor?: string;
  glareColor?: string;
  glareOpacity?: number;
  glareAngle?: number;
  glareSize?: number;
  softness?: number;
  variant?: 'streak' | 'twin' | 'sheen';
  blendMode?: CSSProperties['mixBlendMode'];
  rimGlint?: boolean;
  mode?: 'hover' | 'follow' | 'loop' | 'click';
  transitionDuration?: number;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
}

export function GlareHover({
  width,
  height,
  background,
  borderRadius,
  borderColor,
  glareColor = '#ffffff',
  glareOpacity = 0.14,
  glareAngle = -35,
  glareSize = 35,
  softness = 0.8,
  variant = 'sheen',
  blendMode = 'screen',
  rimGlint = true,
  mode = 'hover',
  transitionDuration = 650,
  className = '',
  style,
  children,
}: GlareHoverProps) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const glareRef = useRef<HTMLDivElement | null>(null);
  const animRef = useRef<Animation | null>(null);
  const [hovered, setHovered] = useState(false);
  const [clickSweep, setClickSweep] = useState(0);

  const clampedOpacity = Math.max(0, Math.min(1, glareOpacity));
  const clampedSoft = Math.max(0.15, Math.min(1, softness));
  const band = Math.max(10, Math.min(60, glareSize));

  const glareBackground = useMemo(() => {
    const tint = `color-mix(in srgb, ${glareColor} ${(clampedOpacity * 100).toFixed(1)}%, transparent)`;
    const softTint = `color-mix(in srgb, ${glareColor} ${(clampedOpacity * 35).toFixed(1)}%, transparent)`;
    const feather = band * clampedSoft;

    if (variant === 'twin') {
      const a1 = Math.max(0, 42 - band * 0.4);
      const a2 = Math.min(100, 58 + band * 0.4);
      return `linear-gradient(${glareAngle}deg, transparent ${Math.max(0, a1 - feather * 0.4)}%, ${tint} ${a1}%, transparent ${a1 + 8}%, transparent ${a2 - 8}%, ${softTint} ${a2}%, transparent ${Math.min(100, a2 + feather * 0.4)}%)`;
    }

    if (variant === 'streak') {
      return `linear-gradient(${glareAngle}deg, transparent ${50 - band * 0.35}%, ${tint} 50%, transparent ${50 + band * 0.35}%)`;
    }

    // Default 'sheen' — wide, feathered frosted glass/ceramic sweep
    return `linear-gradient(${glareAngle}deg, transparent ${Math.max(0, 50 - band - feather * 0.5)}%, ${softTint} ${Math.max(0, 50 - band * 0.45)}%, ${tint} 50%, ${softTint} ${Math.min(100, 50 + band * 0.45)}%, transparent ${Math.min(100, 50 + band + feather * 0.5)}%)`;
  }, [glareColor, clampedOpacity, glareAngle, band, clampedSoft, variant]);

  useEffect(() => {
    const el = glareRef.current;
    if (!el || prefersReducedMotion) {
      return;
    }

    const runSweep = (loop: boolean) => {
      animRef.current?.cancel();
      if (typeof el.animate !== 'function') return;

      const keyframes: Keyframe[] = [
        { transform: 'translate3d(-120%, 0, 0)', opacity: 0 },
        { opacity: 1, offset: 0.2 },
        { opacity: 1, offset: 0.8 },
        { transform: 'translate3d(120%, 0, 0)', opacity: 0 },
      ];

      animRef.current = el.animate(keyframes, {
        duration: Math.max(250, transitionDuration),
        easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
        iterations: loop ? Infinity : 1,
        fill: 'none',
      });
    };

    if (mode === 'loop') {
      runSweep(true);
    } else if (mode === 'click' && clickSweep > 0) {
      runSweep(false);
    }

    return () => {
      animRef.current?.cancel();
      animRef.current = null;
    };
  }, [mode, transitionDuration, clickSweep, prefersReducedMotion]);

  const isCoarsePointer = () =>
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(pointer: coarse)').matches;

  const handleMouseEnter = () => {
    if (prefersReducedMotion || isCoarsePointer()) return;
    setHovered(true);
    if (mode === 'hover' && glareRef.current && typeof glareRef.current.animate === 'function') {
      animRef.current?.cancel();
      animRef.current = glareRef.current.animate(
        [
          { transform: 'translate3d(-115%, 0, 0)', opacity: 0.2 },
          { opacity: 1, offset: 0.25 },
          { opacity: 0.9, offset: 0.75 },
          { transform: 'translate3d(115%, 0, 0)', opacity: 0 },
        ],
        {
          duration: Math.max(250, transitionDuration),
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
          fill: 'forwards',
        },
      );
    }
  };

  const handleMouseLeave = () => {
    setHovered(false);
    if (mode === 'follow' && glareRef.current) {
      glareRef.current.style.opacity = '0';
    }
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (mode !== 'follow' || prefersReducedMotion || isCoarsePointer() || !glareRef.current) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const nx = rect.width > 0 ? (event.clientX - rect.left) / rect.width - 0.5 : 0;
    const tx = nx * 90;
    glareRef.current.style.opacity = '1';
    glareRef.current.style.transform = `translate3d(${tx.toFixed(1)}%, 0, 0)`;
  };

  const handleClick = () => {
    if (mode === 'click' && !prefersReducedMotion) {
      setClickSweep((c) => c + 1);
    }
  };

  const containerStyle: CSSProperties = {
    ...(width !== undefined ? { width: typeof width === 'number' ? `${width}px` : width } : null),
    ...(height !== undefined ? { height: typeof height === 'number' ? `${height}px` : height } : null),
    ...(background !== undefined ? { background } : null),
    ...(borderRadius !== undefined ? { borderRadius } : null),
    ...(borderColor !== undefined ? { borderColor } : null),
    ...style,
  };

  return (
    <div
      className={`relative overflow-hidden ${className}`.trim()}
      style={containerStyle}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onPointerMove={mode === 'follow' ? handlePointerMove : undefined}
      onClick={mode === 'click' ? handleClick : undefined}
    >
      {children}

      {!prefersReducedMotion ? (
        <>
          <div
            ref={glareRef}
            aria-hidden="true"
            className="pointer-events-none absolute -inset-[25%] z-10 will-change-[transform,opacity]"
            style={{
              background: glareBackground,
              mixBlendMode: blendMode,
              transform: 'translate3d(-115%, 0, 0)',
              opacity: 0,
              transition:
                mode === 'follow' ? 'opacity 0.25s ease, transform 0.12s ease-out' : undefined,
            }}
          />
          {rimGlint ? (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-10 rounded-[inherit] transition-opacity duration-500"
              style={{
                opacity: hovered ? 1 : 0,
                boxShadow: `inset 0 1px 0 color-mix(in srgb, ${glareColor} 38%, transparent), inset 1px 0 0 color-mix(in srgb, ${glareColor} 20%, transparent)`,
              }}
            />
          ) : null}
        </>
      ) : null}
    </div>
  );
}
