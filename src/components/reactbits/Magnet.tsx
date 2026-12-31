import { useEffect, useId, useRef, type ReactNode } from 'react';
import { usePrefersReducedMotion } from './usePrefersReducedMotion';

export interface MagnetSpring {
  stiffness?: number;
  damping?: number;
  mass?: number;
}

export interface MagnetProps {
  children: ReactNode;
  padding?: number;
  disabled?: boolean;
  magnetStrength?: number;
  maxOffset?: number;
  exclusive?: boolean;
  axis?: 'both' | 'x' | 'y';
  tilt?: number;
  scale?: number;
  spring?: MagnetSpring;
  wrapperClassName?: string;
  innerClassName?: string;
}

// Lightweight registry so exclusive magnets yield to whichever magnet is nearest the cursor.
const exclusiveDistances = new Map<string, number>();

export function Magnet({
  children,
  padding = 36,
  disabled = false,
  magnetStrength = 2.5,
  maxOffset = 8,
  exclusive = false,
  axis = 'both',
  tilt = 0,
  scale = 1.01,
  spring = { stiffness: 180, damping: 18, mass: 0.6 },
  wrapperClassName = '',
  innerClassName = '',
}: MagnetProps) {
  const id = useId();
  const prefersReducedMotion = usePrefersReducedMotion();
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const innerRef = useRef<HTMLDivElement | null>(null);

  const stiffness = spring.stiffness ?? 180;
  const damping = spring.damping ?? 18;
  const mass = spring.mass ?? 0.6;

  useEffect(() => {
    const wrapper = wrapperRef.current;
    const inner = innerRef.current;
    if (!wrapper || !inner || disabled || prefersReducedMotion) {
      if (inner) {
        inner.style.transform = '';
      }
      exclusiveDistances.delete(id);
      return;
    }

    if (typeof window === 'undefined' || window.matchMedia('(pointer: coarse)').matches) {
      return;
    }

    let rafId: number | null = null;
    let lastTime = performance.now();

    let x = 0;
    let y = 0;
    let vx = 0;
    let vy = 0;
    let tx = 0;
    let ty = 0;

    let s = 1;
    let vs = 0;
    let ts = 1;

    let rx = 0;
    let ry = 0;
    let vrx = 0;
    let vry = 0;
    let trx = 0;
    let tryAngle = 0;

    const clamp = (value: number, limit: number) => Math.max(-limit, Math.min(limit, value));

    const applyTransform = () => {
      if (tilt > 0) {
        inner.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) scale(${s.toFixed(4)}) perspective(500px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
      } else {
        inner.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) scale(${s.toFixed(4)})`;
      }
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const ax = (-stiffness * (x - tx) - damping * vx) / mass;
      const ay = (-stiffness * (y - ty) - damping * vy) / mass;
      const as = (-stiffness * (s - ts) - damping * vs) / mass;
      const arx = (-stiffness * (rx - trx) - damping * vrx) / mass;
      const ary = (-stiffness * (ry - tryAngle) - damping * vry) / mass;

      vx += ax * dt;
      vy += ay * dt;
      vs += as * dt;
      vrx += arx * dt;
      vry += ary * dt;

      x += vx * dt;
      y += vy * dt;
      s += vs * dt;
      rx += vrx * dt;
      ry += vry * dt;

      const settled =
        Math.abs(x - tx) < 0.04 &&
        Math.abs(y - ty) < 0.04 &&
        Math.abs(vx) < 0.04 &&
        Math.abs(vy) < 0.04 &&
        Math.abs(s - ts) < 0.001 &&
        Math.abs(vs) < 0.005 &&
        Math.abs(rx - trx) < 0.05 &&
        Math.abs(ry - tryAngle) < 0.05;

      if (settled) {
        x = tx;
        y = ty;
        s = ts;
        rx = trx;
        ry = tryAngle;
        vx = 0;
        vy = 0;
        vs = 0;
        vrx = 0;
        vry = 0;
        applyTransform();
        rafId = null;
        return;
      }

      applyTransform();
      rafId = requestAnimationFrame(tick);
    };

    const ensureLoop = () => {
      if (rafId === null) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    };

    const resetTarget = () => {
      exclusiveDistances.delete(id);
      tx = 0;
      ty = 0;
      ts = 1;
      trx = 0;
      tryAngle = 0;
      ensureLoop();
    };

    const handlePointerMove = (event: PointerEvent) => {
      const rect = wrapper.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      const dx = event.clientX - centerX;
      const dy = event.clientY - centerY;
      const pad = Math.max(0, padding);

      const inBounds =
        Math.abs(dx) <= rect.width / 2 + pad && Math.abs(dy) <= rect.height / 2 + pad;

      if (!inBounds) {
        if (exclusiveDistances.has(id) || tx !== 0 || ty !== 0 || ts !== 1) {
          resetTarget();
        }
        return;
      }

      if (exclusive) {
        const dist = Math.hypot(dx, dy);
        exclusiveDistances.set(id, dist);
        let nearest = dist;
        exclusiveDistances.forEach((value) => {
          if (value < nearest) nearest = value;
        });
        if (dist > nearest + 0.5) {
          tx = 0;
          ty = 0;
          ts = 1;
          trx = 0;
          tryAngle = 0;
          ensureLoop();
          return;
        }
      }

      const safeStrength = Math.max(0.5, magnetStrength);
      const limit = Math.max(0, maxOffset);

      tx = axis === 'y' ? 0 : clamp(dx / safeStrength, limit);
      ty = axis === 'x' ? 0 : clamp(dy / safeStrength, limit);
      ts = scale;

      if (tilt > 0) {
        const nx = rect.width > 0 ? clamp(dx / (rect.width / 2), 1) : 0;
        const ny = rect.height > 0 ? clamp(dy / (rect.height / 2), 1) : 0;
        trx = -ny * tilt;
        tryAngle = nx * tilt;
      }

      ensureLoop();
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('mouseleave', resetTarget);
    window.addEventListener('blur', resetTarget);

    return () => {
      exclusiveDistances.delete(id);
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('mouseleave', resetTarget);
      window.removeEventListener('blur', resetTarget);
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
      }
      inner.style.transform = '';
    };
  }, [
    id,
    disabled,
    prefersReducedMotion,
    padding,
    magnetStrength,
    maxOffset,
    exclusive,
    axis,
    tilt,
    scale,
    stiffness,
    damping,
    mass,
  ]);

  return (
    <div ref={wrapperRef} className={`relative inline-flex ${wrapperClassName}`.trim()}>
      <div
        ref={innerRef}
        className={`inline-flex will-change-transform ${innerClassName}`.trim()}
      >
        {children}
      </div>
    </div>
  );
}
