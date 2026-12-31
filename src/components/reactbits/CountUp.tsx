import { useEffect, useMemo, useRef, useState } from 'react';
import { animate, useInView, type AnimationPlaybackControls } from 'motion/react';
import { usePrefersReducedMotion } from './usePrefersReducedMotion';

export interface CountUpProps {
  to: number;
  from?: number;
  direction?: 'up' | 'down';
  delay?: number;
  duration?: number;
  separator?: string;
  prefix?: string;
  suffix?: string;
  mode?: 'count' | 'roll';
  easing?: 'easeOut' | 'linear' | 'expo' | 'spring';
  decimals?: number;
  format?: (value: number) => string;
  trigger?: 'view' | 'load';
  replayOnHover?: boolean;
  className?: string;
}

function getDecimalPlaces(value: number): number {
  const str = String(value);
  if (!str.includes('.')) return 0;
  return str.split('.')[1]?.length ?? 0;
}

function formatNumber(
  value: number,
  decimals: number,
  separator: string,
  customFormat?: (val: number) => string,
): string {
  if (customFormat) {
    return customFormat(value);
  }
  const fixed = value.toFixed(decimals);
  if (!separator) {
    return fixed;
  }
  const [intPart = '0', decPart] = fixed.split('.');
  const withSep = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, separator);
  return decPart !== undefined ? `${withSep}.${decPart}` : withSep;
}

function getEaseCurve(easing: NonNullable<CountUpProps['easing']>) {
  switch (easing) {
    case 'linear':
      return 'linear' as const;
    case 'expo':
      return [0.16, 1, 0.3, 1] as const;
    case 'easeOut':
    default:
      return [0.22, 1, 0.36, 1] as const;
  }
}

export function CountUp({
  to,
  from = 0,
  direction = 'up',
  delay = 0,
  duration = 1.1,
  separator = '',
  prefix = '',
  suffix = '',
  mode = 'count',
  easing = 'easeOut',
  decimals,
  format,
  trigger = 'view',
  replayOnHover = false,
  className = '',
}: CountUpProps) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const ref = useRef<HTMLSpanElement | null>(null);
  const controlsRef = useRef<AnimationPlaybackControls | null>(null);
  const timeoutRef = useRef<number | null>(null);
  const isInView = useInView(ref, { once: true, amount: 'some' });

  const resolvedDecimals = useMemo(
    () => decimals ?? Math.max(getDecimalPlaces(from), getDecimalPlaces(to)),
    [decimals, from, to],
  );

  const startValue = direction === 'down' ? to : from;
  const endValue = direction === 'down' ? from : to;
  const isStatic = prefersReducedMotion || startValue === endValue;

  const finalLabel = useMemo(
    () => `${prefix}${formatNumber(endValue, resolvedDecimals, separator, format)}${suffix}`,
    [prefix, endValue, resolvedDecimals, separator, format, suffix],
  );
  const finalFormatted = useMemo(
    () => formatNumber(endValue, resolvedDecimals, separator, format),
    [endValue, resolvedDecimals, separator, format],
  );
  const startFormatted = useMemo(
    () => formatNumber(startValue, resolvedDecimals, separator, format),
    [startValue, resolvedDecimals, separator, format],
  );

  const [displayValue, setDisplayValue] = useState<string>(() =>
    isStatic ? finalFormatted : startFormatted,
  );
  const [runId, setRunId] = useState(0);

  const shouldStart = trigger === 'load' || isInView;

  useEffect(() => {
    if (isStatic || (!shouldStart && runId === 0)) {
      return;
    }

    if (controlsRef.current) {
      controlsRef.current.stop();
      controlsRef.current = null;
    }
    if (timeoutRef.current !== null) {
      window.clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }

    const kickOff = () => {
      if (easing === 'spring') {
        controlsRef.current = animate(startValue, endValue, {
          type: 'spring',
          stiffness: 90,
          damping: 20,
          mass: 0.9,
          onUpdate: (latest) => {
            setDisplayValue(formatNumber(latest, resolvedDecimals, separator, format));
          },
          onComplete: () => {
            setDisplayValue(finalFormatted);
          },
        });
      } else {
        controlsRef.current = animate(startValue, endValue, {
          duration: Math.max(0.1, duration),
          ease: getEaseCurve(easing),
          onUpdate: (latest) => {
            setDisplayValue(formatNumber(latest, resolvedDecimals, separator, format));
          },
          onComplete: () => {
            setDisplayValue(finalFormatted);
          },
        });
      }
    };

    if (delay > 0) {
      timeoutRef.current = window.setTimeout(kickOff, delay * 1000);
    } else {
      kickOff();
    }

    return () => {
      if (controlsRef.current) {
        controlsRef.current.stop();
        controlsRef.current = null;
      }
      if (timeoutRef.current !== null) {
        window.clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
    };
  }, [
    isStatic,
    shouldStart,
    runId,
    startValue,
    endValue,
    resolvedDecimals,
    separator,
    format,
    finalFormatted,
    easing,
    duration,
    delay,
  ]);

  const shownValue = isStatic ? finalFormatted : displayValue;

  const handleMouseEnter = () => {
    if (replayOnHover && !isStatic) {
      setRunId((id) => id + 1);
    }
  };

  if (mode === 'roll' && !isStatic && !format) {
    const chars = shownValue.split('');
    return (
      <span
        ref={ref}
        aria-label={finalLabel}
        onMouseEnter={replayOnHover ? handleMouseEnter : undefined}
        className={`inline-flex items-baseline tabular-nums ${className}`.trim()}
      >
        {prefix ? <span aria-hidden="true">{prefix}</span> : null}
        <span aria-hidden="true" className="inline-flex items-baseline overflow-hidden">
          {chars.map((char, idx) => (
            <span
              key={`${idx}-${char}`}
              className="inline-block transition-transform duration-150 ease-out"
            >
              {char}
            </span>
          ))}
        </span>
        {suffix ? <span aria-hidden="true">{suffix}</span> : null}
      </span>
    );
  }

  return (
    <span
      ref={ref}
      aria-label={finalLabel}
      onMouseEnter={replayOnHover ? handleMouseEnter : undefined}
      className={`tabular-nums ${className}`.trim()}
    >
      <span aria-hidden="true">
        {prefix}
        {shownValue}
        {suffix}
      </span>
    </span>
  );
}
