import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { usePrefersReducedMotion } from './usePrefersReducedMotion';

export interface ShinyTextProps {
  text?: string;
  children?: ReactNode;
  color?: string;
  shineColor?: string;
  speed?: number;
  delay?: number;
  angle?: number;
  shineWidth?: number;
  softness?: number;
  trigger?: 'loop' | 'hover' | 'view';
  disabled?: boolean;
  className?: string;
}

export function ShinyText({
  text,
  children,
  color = '#FF6B2B',
  shineColor = '#FFC2A3',
  speed = 4,
  delay = 4,
  angle = 120,
  shineWidth = 25,
  softness = 0.8,
  trigger = 'loop',
  disabled = false,
  className = '',
}: ShinyTextProps) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const ref = useRef<HTMLSpanElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const timeoutRef = useRef<number | null>(null);
  const [hoverTick, setHoverTick] = useState(0);
  const [viewActive, setViewActive] = useState(false);

  const isStatic = disabled || prefersReducedMotion;

  const backgroundImage = useMemo(() => {
    // Gradient canvas is 300% wide so the highlight moves fully off-left (-0.17W) to off-right (+1.17W)
    // while keeping background-position strictly within 0%..100% (never sliding off the text box).
    const bandOnGradient = Math.max(4, Math.min(24, shineWidth / 3));
    const halfBand = bandOnGradient / 2;
    const feather = Math.max(2, bandOnGradient * Math.max(0.15, Math.min(1, softness)));
    const center = 50;
    const innerStart = Math.max(0, center - halfBand);
    const innerEnd = Math.min(100, center + halfBand);
    const outerStart = Math.max(0, innerStart - feather);
    const outerEnd = Math.min(100, innerEnd + feather);

    return `linear-gradient(${angle}deg, ${color} 0%, ${color} ${outerStart.toFixed(2)}%, ${shineColor} ${innerStart.toFixed(2)}%, ${shineColor} ${innerEnd.toFixed(2)}%, ${color} ${outerEnd.toFixed(2)}%, ${color} 100%)`;
  }, [angle, color, shineColor, shineWidth, softness]);

  useEffect(() => {
    if (isStatic || trigger !== 'view') return;
    const node = ref.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setViewActive(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [isStatic, trigger]);

  useEffect(() => {
    const node = ref.current;
    if (!node || isStatic) return;

    const sweepMs = Math.max(300, speed * 1000);
    const pauseMs = Math.max(0, delay * 1000);
    let disposed = false;
    let inViewport = typeof IntersectionObserver === 'undefined';

    const clearTimers = () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      if (timeoutRef.current !== null) {
        window.clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
    };

    const setPosition = (progress: number) => {
      // Strictly clamped 100% -> 0% so a 300%-wide gradient ALWAYS covers 100% of the text box
      const clamped = Math.max(0, Math.min(1, progress));
      const pos = 100 - clamped * 100;
      node.style.backgroundPosition = `${pos.toFixed(2)}% 50%`;
    };

    const runSweep = (onDone?: () => void) => {
      if (disposed) return;
      clearTimers();
      const startTime = performance.now();

      const tick = (now: number) => {
        if (disposed) return;
        if (document.hidden || (trigger === 'loop' && !inViewport)) {
          setPosition(0);
          rafRef.current = null;
          return;
        }
        const t = Math.min(1, (now - startTime) / sweepMs);
        const eased = 0.5 - Math.cos(t * Math.PI) / 2;
        setPosition(eased);
        if (t < 1) {
          rafRef.current = requestAnimationFrame(tick);
        } else {
          rafRef.current = null;
          onDone?.();
        }
      };

      rafRef.current = requestAnimationFrame(tick);
    };

    if (trigger === 'loop') {
      const scheduleNextLoop = (waitMs: number) => {
        if (disposed || document.hidden || !inViewport) return;
        clearTimers();
        timeoutRef.current = window.setTimeout(() => {
          timeoutRef.current = null;
          if (disposed || document.hidden || !inViewport) return;
          runSweep(() => {
            setPosition(0);
            scheduleNextLoop(pauseMs);
          });
        }, waitMs);
      };

      const handleVisibilityChange = () => {
        if (document.hidden) {
          clearTimers();
          setPosition(0);
        } else if (inViewport) {
          scheduleNextLoop(Math.min(400, pauseMs));
        }
      };

      let observer: IntersectionObserver | null = null;
      if (typeof IntersectionObserver !== 'undefined') {
        observer = new IntersectionObserver(
          (entries) => {
            const visible = entries.some((entry) => entry.isIntersecting);
            inViewport = visible;
            if (!visible) {
              clearTimers();
              setPosition(0);
            } else if (!document.hidden && rafRef.current === null && timeoutRef.current === null) {
              scheduleNextLoop(0);
            }
          },
          { threshold: 0.05 },
        );
        observer.observe(node);
      } else if (!document.hidden) {
        scheduleNextLoop(0);
      }

      setPosition(0);
      document.addEventListener('visibilitychange', handleVisibilityChange);

      return () => {
        disposed = true;
        clearTimers();
        observer?.disconnect();
        document.removeEventListener('visibilitychange', handleVisibilityChange);
      };
    }

    const viewFallback = trigger === 'view' && typeof IntersectionObserver === 'undefined';
    const shouldRunOnce =
      (trigger === 'hover' && hoverTick > 0) || (trigger === 'view' && (viewActive || viewFallback));

    if (!shouldRunOnce) {
      setPosition(0);
      return clearTimers;
    }

    runSweep();

    return () => {
      disposed = true;
      clearTimers();
    };
  }, [isStatic, trigger, speed, delay, hoverTick, viewActive]);

  const handleMouseEnter = () => {
    if (trigger === 'hover' && !isStatic) {
      setHoverTick((t) => t + 1);
    }
  };

  const label = children ?? text;

  if (isStatic) {
    return (
      <span ref={ref} className={className} style={{ color }}>
        {label}
      </span>
    );
  }

  return (
    <span
      ref={ref}
      onMouseEnter={trigger === 'hover' ? handleMouseEnter : undefined}
      className={`inline-block bg-clip-text text-transparent ${className}`.trim()}
      style={{
        backgroundColor: color,
        backgroundImage,
        backgroundSize: '300% 100%',
        backgroundRepeat: 'no-repeat',
        backgroundPosition: '100% 50%',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
      }}
    >
      {label}
    </span>
  );
}
