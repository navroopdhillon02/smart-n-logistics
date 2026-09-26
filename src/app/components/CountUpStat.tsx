'use client';

import { useEffect, useRef, useState } from 'react';

interface CountUpStatProps {
  target: number;        // e.g. 35
  suffix?: string;       // e.g. "+"
  prefix?: string;       // e.g. "₹"
  duration?: number;     // ms
  className?: string;
}

/**
 * Animates a number counting up from 0 to `target` once it scrolls
 * into view — the effect behind Logizai's odometer-style stat blocks,
 * done via requestAnimationFrame rather than literal spinning digits.
 */
export default function CountUpStat({
  target,
  suffix = '',
  prefix = '',
  duration = 1400,
  className = '',
}: CountUpStatProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const [value, setValue] = useState(0);
  const started = useRef(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (prefersReduced) {
      setValue(target);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started.current) {
          started.current = true;
          const start = performance.now();

          const tick = (now: number) => {
            const progress = Math.min((now - start) / duration, 1);
            // ease-out cubic, matches Webflow's default easing feel
            const eased = 1 - Math.pow(1 - progress, 3);
            setValue(Math.round(eased * target));
            if (progress < 1) requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
          observer.unobserve(node);
        }
      },
      { threshold: 0.4 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [target, duration]);

  return (
    <span ref={ref} className={className}>
      {prefix}
      {value}
      {suffix}
    </span>
  );
}