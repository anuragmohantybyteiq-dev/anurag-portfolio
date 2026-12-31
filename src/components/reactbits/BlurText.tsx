import { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import { motion, MotionConfig, type Transition } from 'motion/react';
import { usePrefersReducedMotion } from './usePrefersReducedMotion';

export type BlurTextElement = 'p' | 'span' | 'h1' | 'h2' | 'h3';
export type BlurTextEffect = 'blur' | 'zoom' | 'tilt' | 'focus' | 'drift';
export type BlurTextTrigger = 'view' | 'load' | 'hover' | 'click';

export interface BlurTextProps {
  text?: string;
  as?: BlurTextElement;
  animateBy?: 'words' | 'letters';
  direction?: 'top' | 'bottom';
  delay?: number;
  stepDuration?: number;
  blur?: number;
  distance?: number;
  effect?: BlurTextEffect;
  trigger?: BlurTextTrigger;
  threshold?: number;
  rootMargin?: string;
  className?: string;
  color?: string;
  focusOnHover?: boolean;
  onAnimationComplete?: () => void;
}

type KeyframeState = {
  opacity: number;
  filter: string;
  x?: number;
  y?: number;
  scale?: number;
  rotateX?: number;
};

export function BlurText({
  text = '',
  as = 'p',
  animateBy = 'words',
  direction = 'bottom',
  delay = 50,
  stepDuration = 0.3,
  blur = 6,
  distance = 14,
  effect = 'blur',
  trigger = 'load',
  threshold = 0.1,
  rootMargin = '0px',
  className = '',
  color,
  focusOnHover = false,
  onAnimationComplete,
}: BlurTextProps) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const containerRef = useRef<HTMLElement | null>(null);
  const completedRef = useRef(false);

  const [inView, setInView] = useState<boolean>(trigger === 'load');
  const [hovered, setHovered] = useState<boolean>(false);
  const [cycle, setCycle] = useState<number>(0);
  const [isSettled, setIsSettled] = useState<boolean>(false);

  const segments = useMemo(() => {
    if (animateBy === 'words') {
      return text.split(/\s+/).filter(Boolean);
    }
    return Array.from(text);
  }, [text, animateBy]);

  useEffect(() => {
    if (prefersReducedMotion || trigger !== 'view') {
      return;
    }

    const node = containerRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold, rootMargin },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [trigger, threshold, rootMargin, prefersReducedMotion]);

  const effectiveInView =
    trigger === 'load' ||
    prefersReducedMotion ||
    typeof IntersectionObserver === 'undefined' ||
    inView;

  const initialState = useMemo<KeyframeState>(() => {
    // Keep Hero/load-triggered headings legible immediately instead of hiding at opacity 0.
    const startOpacity = trigger === 'load' ? 0.35 : 0.15;
    const offsetY = direction === 'top' ? -distance : distance;
    const blurValue = `blur(${Math.max(0, blur)}px)`;

    switch (effect) {
      case 'zoom':
        return { opacity: startOpacity, filter: blurValue, scale: 1.08, y: 0 };
      case 'tilt':
        return {
          opacity: startOpacity,
          filter: blurValue,
          y: offsetY,
          rotateX: direction === 'top' ? -18 : 18,
        };
      case 'focus':
        return { opacity: Math.max(startOpacity, 0.55), filter: blurValue, y: 0 };
      case 'drift':
        return { opacity: startOpacity, filter: blurValue, x: -Math.round(distance * 0.6), y: offsetY * 0.4 };
      case 'blur':
      default:
        return { opacity: startOpacity, filter: blurValue, y: offsetY };
    }
  }, [trigger, direction, distance, blur, effect]);

  const finalState = useMemo<KeyframeState>(() => {
    const rest: KeyframeState = { opacity: 1, filter: 'blur(0px)' };
    if (effect === 'zoom') rest.scale = 1;
    if (effect === 'tilt') {
      rest.y = 0;
      rest.rotateX = 0;
    }
    if (effect === 'drift') {
      rest.x = 0;
      rest.y = 0;
    }
    if (effect === 'blur') rest.y = 0;
    return rest;
  }, [effect]);

  const shouldAnimate =
    !prefersReducedMotion &&
    (trigger === 'load' || trigger === 'view' ? effectiveInView : trigger === 'hover' ? hovered || cycle > 0 : cycle > 0);

  const isInline = as === 'span';
  const layoutClass = isInline ? 'inline' : 'block';
  const style = color ? { color } : undefined;

  const handleMouseEnter = () => {
    setHovered(true);
    if (trigger === 'hover' && !prefersReducedMotion) {
      completedRef.current = false;
      setIsSettled(false);
      setCycle((c) => c + 1);
    }
  };

  const handleMouseLeave = () => {
    setHovered(false);
  };

  const handleClick = () => {
    if (trigger === 'click' && !prefersReducedMotion) {
      completedRef.current = false;
      setIsSettled(false);
      setCycle((c) => c + 1);
    }
  };

  const setRef = (el: HTMLElement | null) => {
    containerRef.current = el;
  };

  const willChangeClass = isSettled ? '' : 'will-change-[transform,filter,opacity]';

  const content = prefersReducedMotion ? (
    text
  ) : (
    segments.map((segment, index) => {
      const isLast = index === segments.length - 1;
      const delaySec = (index * delay) / 1000;
      const transition: Transition = {
        duration: stepDuration,
        delay: delaySec,
        ease: [0.22, 1, 0.36, 1],
      };

      const targetState =
        focusOnHover && hovered
          ? { ...finalState, opacity: 1, filter: 'blur(0px)' }
          : shouldAnimate
            ? finalState
            : initialState;

      return (
        <Fragment key={`${cycle}-${index}-${segment}`}>
          <motion.span
            aria-hidden="true"
            className={`inline-block ${willChangeClass}`.trim()}
            style={effect === 'tilt' ? { transformPerspective: 600 } : undefined}
            initial={trigger === 'hover' || trigger === 'click' ? finalState : initialState}
            animate={targetState}
            transition={transition}
            onAnimationComplete={
              isLast && shouldAnimate
                ? () => {
                    if (!completedRef.current) {
                      completedRef.current = true;
                      setIsSettled(true);
                      onAnimationComplete?.();
                    }
                  }
                : undefined
            }
          >
            {segment === ' ' ? '\u00A0' : segment}
          </motion.span>
          {animateBy === 'words' && !isLast ? ' ' : null}
        </Fragment>
      );
    })
  );

  const sharedProps = {
    ref: setRef,
    className: `${layoutClass} ${className}`.trim(),
    style,
    'aria-label': text,
    onMouseEnter: focusOnHover || trigger === 'hover' ? handleMouseEnter : undefined,
    onMouseLeave: focusOnHover || trigger === 'hover' ? handleMouseLeave : undefined,
    onClick: trigger === 'click' ? handleClick : undefined,
  };

  const rendered = (() => {
    switch (as) {
      case 'span':
        return <span {...sharedProps}>{content}</span>;
      case 'h1':
        return <h1 {...sharedProps}>{content}</h1>;
      case 'h2':
        return <h2 {...sharedProps}>{content}</h2>;
      case 'h3':
        return <h3 {...sharedProps}>{content}</h3>;
      case 'p':
      default:
        return <p {...sharedProps}>{content}</p>;
    }
  })();

  return <MotionConfig reducedMotion="user">{rendered}</MotionConfig>;
}
