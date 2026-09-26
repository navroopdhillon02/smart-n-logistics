'use client';

import { useEffect, useRef, useState, ReactNode } from 'react';

type Direction = 'up' | 'left' | 'right' | 'none';

interface AnimatedSectionProps {
  children: ReactNode;
  delay?: number;        // ms, used for stagger (e.g. index * 80)
  direction?: Direction; // which way it slides in from
  duration?: number;     // ms
  className?: string;
  once?: boolean;        // only animate the first time it enters view
}

/**
 * Fade + slide reveal on scroll, matching Webflow IX2's default
 * "fade in, slide up 24px" pattern used throughout Logizai.
 * Respects prefers-reduced-motion automatically.
 */
export default function AnimatedSection({
  children,
  delay = 0,
  direction = 'up',
  duration = 600,
  className = '',
  once = true,
}: AnimatedSectionProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (prefersReduced) {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          if (once) observer.unobserve(node);
        } else if (!once) {
          setVisible(false);
        }
      },
      { threshold: 0.15, rootMargin: '0px 0px -60px 0px' }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [once]);

  const offset: Record<Direction, string> = {
    up: 'translateY(24px)',
    left: 'translateX(-24px)',
    right: 'translateX(24px)',
    none: 'translateY(0)',
  };

  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? 'translate(0,0)' : offset[direction],
        transition: `opacity ${duration}ms ease, transform ${duration}ms ease`,
        transitionDelay: `${delay}ms`,
        willChange: 'opacity, transform',
      }}
    >
      {children}
    </div>
  );
}