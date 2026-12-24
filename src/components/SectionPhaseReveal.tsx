import React, { useEffect, useRef, useState } from 'react';

interface SectionPhaseRevealProps {
  children: React.ReactNode;
  className?: string;
  delayMs?: number;
}

/**
 * Lightweight, compositor-only (opacity + translate3d) scroll reveal wrapper for non-sticky sections.
 * Automatically disables motion under `prefers-reduced-motion: reduce`.
 */
export const SectionPhaseReveal: React.FC<SectionPhaseRevealProps> = ({
  children,
  className = '',
  delayMs = 0,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

    if (prefersReduced || typeof IntersectionObserver === 'undefined') {
      setReducedMotion(true);
      setRevealed(true);
      return;
    }

    const el = containerRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setRevealed(true);
          observer.disconnect();
        }
      },
      { threshold: 0.08, rootMargin: '0px 0px -32px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  if (reducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <div
      ref={containerRef}
      style={{
        transitionProperty: 'opacity, transform',
        transitionDuration: '650ms',
        transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
        transitionDelay: `${delayMs}ms`,
        opacity: revealed ? 1 : 0,
        transform: revealed ? 'translate3d(0, 0, 0)' : 'translate3d(0, 18px, 0)',
      }}
      className={`will-change-transform ${className}`}
    >
      {children}
    </div>
  );
};

/**
 * Subtle 1px copper-to-alpine hairline seam dividing chapters without obstructing artwork.
 */
export const SectionSeam: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div aria-hidden="true" className={`section-seam ${className}`} />
);
