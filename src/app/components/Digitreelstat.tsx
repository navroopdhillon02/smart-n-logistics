'use client';

import { useEffect, useRef, useState } from 'react';

/** One rolling digit column: a strip of 0–9 clipped to one row's height,
 *  translated up until the target digit sits in the visible window. */
function DigitColumn({ digit, active }: { digit: number; active: boolean }) {
  return (
    <span className="inline-block h-[1em] overflow-hidden align-bottom">
      <span
        className="flex flex-col ease-out"
        style={{
          transitionProperty: 'transform',
          transitionDuration: '900ms',
          transform: active ? `translateY(-${digit * 10}%)` : 'translateY(0%)',
        }}
      >
        {Array.from({ length: 10 }, (_, i) => (
          <span key={i} className="h-[1em] leading-[1em]">
            {i}
          </span>
        ))}
      </span>
    </span>
  );
}

interface DigitReelStatProps {
  target: number;    // e.g. 35 -> renders as two rolling columns, "3" then "5"
  suffix?: string;
  className?: string;
}

/**
 * Faithful port of Logizai's "transport-counter" component: digits
 * roll into place from a clipped 0–9 strip rather than counting up.
 * Triggers once when scrolled into view; respects prefers-reduced-motion.
 */
export default function DigitReelStat({
  target,
  suffix = '',
  className = '',
}: DigitReelStatProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const [active, setActive] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setActive(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setActive(true);
          observer.unobserve(node);
        }
      },
      { threshold: 0.4 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const digits = String(target).split('').map(Number);

  return (
    <span ref={ref} className={className}>
      {digits.map((d, i) => (
        <DigitColumn key={i} digit={d} active={active} />
      ))}
      {suffix}
    </span>
  );
}