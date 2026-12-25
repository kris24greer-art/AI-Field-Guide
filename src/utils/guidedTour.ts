import { useCallback, useEffect, useRef, useState } from 'react';
import {
  clamp,
  computeBendCenterProgress,
  DIAGNOSTIC_STOP_WINDOWS,
  REALITY_BEAT_WINDOWS,
  RevealWindow,
  RIVER_BEND_WINDOWS,
} from './scrollMath';
import { RiverChoice } from './riverRouting';
import { setMagneticSnapSuppressed } from './magneticScroll';

export type GuidedTourStatus = 'idle' | 'playing' | 'paused';
export type GuidedTourPhase = 'traveling' | 'dwelling';

export interface GuidedTourStop {
  id: string;
  label: string;
  y: number;
  dwellMs: number;
}

export interface GuidedTourController {
  status: GuidedTourStatus;
  phase: GuidedTourPhase;
  isActive: boolean;
  isPlaying: boolean;
  isPaused: boolean;
  currentStopIndex: number;
  totalStops: number;
  currentStopLabel: string;
  dwellProgress: number;
  startTour: () => void;
  pauseTour: () => void;
  resumeTour: () => void;
  togglePause: () => void;
  nextStop: () => void;
  stopTour: () => void;
}

export const DEFAULT_DWELL_MS = 6000;
export const MIN_TRANSITION_MS = 1400;
export const MAX_TRANSITION_MS = 4800;
export const TOUR_PIXELS_PER_SECOND = 480;

const TOUR_PAUSE_KEYS = new Set([
  'Escape',
  'ArrowUp',
  'ArrowDown',
  'PageUp',
  'PageDown',
  ' ',
  'Spacebar',
  'Home',
  'End',
]);

/**
 * Smooth cubic ease-in-out curve for fluid scroll-scrubbed canvas playback.
 */
export function easeInOutCubic(t: number): number {
  const x = clamp(t, 0, 1);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

/**
 * Scales scroll duration smoothly to distance so river and lake canvases scrub fluidly
 * without jerky jumps or overly sluggish drags.
 */
export function computeTourTransitionDurationMs(distancePx: number): number {
  const absDist = Math.abs(Number.isFinite(distancePx) ? distancePx : 0);
  if (absDist < 2) return 0;
  const rawMs = (absDist / TOUR_PIXELS_PER_SECOND) * 1000;
  return Math.round(clamp(rawMs, MIN_TRANSITION_MS, MAX_TRANSITION_MS));
}

/**
 * Finds the next stop strictly ahead of `currentY` (with a small 32px tolerance).
 * When starting near the top of the page, advances straight into Reality Check Beat 01
 * so clicking "Guided Tour" produces immediate smooth motion.
 */
export function findNextTourStopIndex(
  currentY: number,
  stops: readonly GuidedTourStop[]
): number {
  if (stops.length === 0) return 0;
  const safeY = Number.isFinite(currentY) ? currentY : 0;
  for (let i = 0; i < stops.length; i++) {
    if (stops[i].y > safeY + 32) {
      return i;
    }
  }
  return stops.length - 1;
}

/**
 * Picks the start stop when the user clicks "Guided Tour": if already near or at the
 * final stop, restart cleanly from Stop 0 ("1/N") instead of immediately pausing at N/N.
 */
export function resolveTourStartIndex(
  currentY: number,
  stops: readonly GuidedTourStop[]
): number {
  if (stops.length === 0) return 0;
  const safeY = Number.isFinite(currentY) ? currentY : 0;
  const lastStopY = stops[stops.length - 1].y;
  if (safeY >= lastStopY - 64) {
    return 0;
  }
  return findNextTourStopIndex(safeY, stops);
}

/**
 * Finds the stop closest to `currentY` for accurate HUD labeling.
 */
export function findClosestTourStopIndex(
  currentY: number,
  stops: readonly GuidedTourStop[]
): number {
  if (stops.length === 0) return 0;
  const safeY = Number.isFinite(currentY) ? currentY : 0;
  let bestIdx = 0;
  let bestDist = Math.abs(stops[0].y - safeY);
  for (let i = 1; i < stops.length; i++) {
    const dist = Math.abs(stops[i].y - safeY);
    if (dist < bestDist) {
      bestDist = dist;
      bestIdx = i;
    }
  }
  return bestIdx;
}

/**
 * Returns true if the event target is part of the Guided Tour UI itself (HUD or card Pause button)
 * so interacting with tour controls does not trigger the page-interaction auto-pause listener.
 */
export function isTourControlElement(target: EventTarget | null): boolean {
  if (!target || typeof Element === 'undefined' || !(target instanceof Element)) {
    return false;
  }
  return target.closest('[data-tour-control="true"]') !== null;
}

/**
 * Returns true when a user interacts with an interactive page control (slider, toggle, form input, tab)
 * so the tour politely pauses instead of scrolling away from what they are adjusting.
 */
export function isInteractivePageControl(target: EventTarget | null): boolean {
  if (!target || typeof Element === 'undefined' || !(target instanceof Element)) {
    return false;
  }
  if (isTourControlElement(target)) return false;

  const interactive = target.closest(
    'input, textarea, select, [role="slider"], [role="tab"], [aria-pressed], [data-testid^="research-stat-"]'
  );
  return interactive !== null;
}

function buildStickyStops(
  elementId: string,
  windows: readonly RevealWindow[],
  labels: readonly string[],
  viewportHeight: number
): GuidedTourStop[] {
  const el = document.getElementById(elementId);
  if (!el) return [];

  const trackTop = Math.round(el.getBoundingClientRect().top + window.scrollY);
  const scrollable = Math.max(1, el.offsetHeight - viewportHeight);

  return windows.map((_, idx) => {
    const centerProgress = computeBendCenterProgress(idx, windows);
    return {
      id: `${elementId}-stop-${idx}`,
      label: labels[idx] ?? `${elementId} ${idx + 1}`,
      y: Math.round(trackTop + centerProgress * scrollable),
      dwellMs: DEFAULT_DWELL_MS,
    };
  });
}

/**
 * Collects every Guided Tour stop in exact visual page order:
 * 1. LivingHero -> RealityCheck (Beat 01, Beat 02, Research & Calculator)
 * 2. RiverFork -> Path 1 (Bends 01-04) -> Path 2 (Bends 01-04) in current DOM order
 * 3. DiagnosticSection (Stops 01-05) -> PathComparisonSection -> ConsultationFooter
 */
export function collectGuidedTourStops(): GuidedTourStop[] {
  if (typeof window === 'undefined' || typeof document === 'undefined') return [];

  const vh = window.innerHeight || 900;
  const getAbsTop = (el: HTMLElement) => Math.round(el.getBoundingClientRect().top + window.scrollY);
  const stops: GuidedTourStop[] = [];

  // 1. Hero
  stops.push({ id: 'hero', label: 'Welcome', y: 0, dwellMs: 3500 });

  // 2. Reality Check Beats 01 & 02
  stops.push(
    ...buildStickyStops(
      'reality-check-visual',
      REALITY_BEAT_WINDOWS,
      ['Reality Check · 01', 'Reality Check · 02'],
      vh
    )
  );

  // 3. Research & Cost-of-Waiting Stage
  const researchEl = document.querySelector<HTMLElement>('[data-testid="research-stage"]');
  if (researchEl) {
    stops.push({
      id: 'research-stage',
      label: 'Research & Calculator',
      y: getAbsTop(researchEl),
      dwellMs: DEFAULT_DWELL_MS,
    });
  }

  // 4. River Fork
  const forkEl = document.getElementById('river-fork');
  if (forkEl) {
    stops.push({
      id: 'river-fork',
      label: 'Choose Your River',
      y: getAbsTop(forkEl),
      dwellMs: DEFAULT_DWELL_MS,
    });
  }

  // 5 & 6. River Journeys in current DOM order
  const riverTracks = document.querySelectorAll<HTMLElement>('#path-1, #path-2');
  riverTracks.forEach((track) => {
    const isPath1 = track.id === 'path-1';
    const prefix = isPath1 ? 'Path 1' : 'Path 2';
    stops.push(
      ...buildStickyStops(
        track.id,
        RIVER_BEND_WINDOWS,
        [`${prefix} · Bend 01`, `${prefix} · Bend 02`, `${prefix} · Bend 03`, `${prefix} · Bend 04`],
        vh
      )
    );
  });

  // 7. Bottom Lake Diagnostic & Bundle Builder (5 stops)
  stops.push(
    ...buildStickyStops(
      'find-your-fit',
      DIAGNOSTIC_STOP_WINDOWS,
      ['Website + AI Bundles', 'Bundle Builder', 'Website Tiers', 'Real Scenarios', 'Owner Checklist'],
      vh
    )
  );

  // 8. Side-by-Side Comparison
  const compareEl = document.getElementById('compare-paths');
  if (compareEl) {
    stops.push({
      id: 'compare-paths',
      label: 'Path 1 vs. Path 2',
      y: getAbsTop(compareEl),
      dwellMs: DEFAULT_DWELL_MS,
    });
  }

  // 9. Consultation Footer (final stop)
  const consultEl =
    document.getElementById('consultation') ?? document.getElementById('book-call');
  if (consultEl) {
    stops.push({
      id: 'consultation',
      label: 'Book 15-Min Call',
      y: getAbsTop(consultEl),
      dwellMs: 0,
    });
  }

  return stops;
}

function prefersReducedMotionNow(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * 100% optional, OFF-by-default Guided Tour auto-scroll hook.
 * Smoothly glides through every stop in page order, dwells ~6s per card with a live progress value,
 * suppresses magnetic auto-snap while active, respects prefers-reduced-motion, and immediately
 * pauses on any manual scroll, interactive widget touch, or Escape key.
 */
export function useGuidedTour(selectedNextRiver: RiverChoice): GuidedTourController {
  const [status, setStatus] = useState<GuidedTourStatus>('idle');
  const [phase, setPhase] = useState<GuidedTourPhase>('traveling');
  const [currentStopIndex, setCurrentStopIndex] = useState(0);
  const [totalStops, setTotalStops] = useState(0);
  const [currentStopLabel, setCurrentStopLabel] = useState('');
  const [dwellProgress, setDwellProgress] = useState(0);

  const statusRef = useRef<GuidedTourStatus>('idle');
  const stopsRef = useRef<GuidedTourStop[]>([]);
  const targetIndexRef = useRef<number>(0);
  const rafIdRef = useRef<number | null>(null);
  const dwellElapsedRef = useRef<number>(0);

  const cancelFrame = useCallback(() => {
    if (rafIdRef.current !== null && typeof window !== 'undefined') {
      window.cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
    }
  }, []);

  const syncMagneticSuppression = useCallback((nextStatus: GuidedTourStatus) => {
    setMagneticSnapSuppressed(nextStatus === 'playing');
  }, []);

  const pauseTour = useCallback(() => {
    if (statusRef.current !== 'playing') return;
    cancelFrame();
    statusRef.current = 'paused';
    setStatus('paused');
    syncMagneticSuppression('paused');
  }, [cancelFrame, syncMagneticSuppression]);

  const stopTour = useCallback(() => {
    cancelFrame();
    statusRef.current = 'idle';
    dwellElapsedRef.current = 0;
    setStatus('idle');
    setPhase('traveling');
    setDwellProgress(0);
    syncMagneticSuppression('idle');
  }, [cancelFrame, syncMagneticSuppression]);

  const travelToStopRef = useRef<(index: number, resumeDwellMs?: number) => void>(() => {});

  const beginDwell = useCallback(
    (stopIndex: number, initialElapsedMs = 0) => {
      cancelFrame();
      const stops = stopsRef.current;
      const stop = stops[stopIndex];
      if (!stop || statusRef.current !== 'playing') return;

      targetIndexRef.current = stopIndex;
      setCurrentStopIndex(stopIndex);
      setCurrentStopLabel(stop.label);

      // Final stop reached: settle cleanly and pause so visitor can fill out the form
      if (stopIndex >= stops.length - 1 || stop.dwellMs <= 0) {
        setPhase('dwelling');
        setDwellProgress(1);
        dwellElapsedRef.current = 0;
        statusRef.current = 'paused';
        setStatus('paused');
        syncMagneticSuppression('paused');
        return;
      }

      setPhase('dwelling');
      const totalDwell = stop.dwellMs;
      const startedAt = performance.now() - initialElapsedMs;

      const tickDwell = (now: number) => {
        if (statusRef.current !== 'playing') return;
        const elapsed = now - startedAt;
        dwellElapsedRef.current = elapsed;
        const progress = clamp(elapsed / totalDwell, 0, 1);
        setDwellProgress(progress);

        if (progress >= 1) {
          dwellElapsedRef.current = 0;
          rafIdRef.current = null;
          const nextIdx = stopIndex + 1;
          if (nextIdx < stopsRef.current.length) {
            travelToStopRef.current(nextIdx);
          } else {
            statusRef.current = 'paused';
            setStatus('paused');
            syncMagneticSuppression('paused');
          }
          return;
        }

        rafIdRef.current = window.requestAnimationFrame(tickDwell);
      };

      rafIdRef.current = window.requestAnimationFrame(tickDwell);
    },
    [cancelFrame, syncMagneticSuppression]
  );

  const travelToStop = useCallback(
    (stopIndex: number) => {
      cancelFrame();
      const stops = collectGuidedTourStops();
      stopsRef.current = stops;
      setTotalStops(stops.length);

      if (stops.length === 0) {
        stopTour();
        return;
      }

      const clampedIndex = clamp(stopIndex, 0, stops.length - 1);
      const stop = stops[clampedIndex];
      targetIndexRef.current = clampedIndex;
      setCurrentStopIndex(clampedIndex);
      setCurrentStopLabel(stop.label);
      setPhase('traveling');
      setDwellProgress(0);
      dwellElapsedRef.current = 0;

      const maxScrollY = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      const targetY = clamp(stop.y, 0, maxScrollY);
      const startY = window.scrollY;
      const distance = targetY - startY;

      // Respect prefers-reduced-motion by stepping directly to each stop
      if (prefersReducedMotionNow() || Math.abs(distance) < 2) {
        window.scrollTo({ top: targetY, behavior: 'auto' });
        beginDwell(clampedIndex, 0);
        return;
      }

      const durationMs = computeTourTransitionDurationMs(distance);
      const startTime = performance.now();

      const tickScroll = (now: number) => {
        if (statusRef.current !== 'playing') return;

        const rawT = clamp((now - startTime) / durationMs, 0, 1);
        const eased = easeInOutCubic(rawT);
        const nextY = startY + distance * eased;

        window.scrollTo({ top: nextY, behavior: 'auto' });

        if (rawT >= 1) {
          window.scrollTo({ top: targetY, behavior: 'auto' });
          rafIdRef.current = null;
          beginDwell(clampedIndex, 0);
          return;
        }

        rafIdRef.current = window.requestAnimationFrame(tickScroll);
      };

      rafIdRef.current = window.requestAnimationFrame(tickScroll);
    },
    [beginDwell, cancelFrame, stopTour]
  );

  useEffect(() => {
    travelToStopRef.current = travelToStop;
  }, [travelToStop]);

  const startTour = useCallback(() => {
    if (typeof window === 'undefined') return;
    const stops = collectGuidedTourStops();
    stopsRef.current = stops;
    setTotalStops(stops.length);
    if (stops.length === 0) return;

    const currentY = window.scrollY || 0;
    const startIdx = resolveTourStartIndex(currentY, stops);

    statusRef.current = 'playing';
    setStatus('playing');
    syncMagneticSuppression('playing');
    travelToStop(startIdx);
  }, [syncMagneticSuppression, travelToStop]);

  const resumeTour = useCallback(() => {
    if (typeof window === 'undefined') return;
    const stops = collectGuidedTourStops();
    stopsRef.current = stops;
    setTotalStops(stops.length);
    if (stops.length === 0) return;

    const currentY = window.scrollY || 0;
    const currentTarget = stops[targetIndexRef.current];

    statusRef.current = 'playing';
    setStatus('playing');
    syncMagneticSuppression('playing');

    // If user didn't scroll away from the stop they paused on, advance cleanly if near end of dwell
    if (currentTarget && Math.abs(currentTarget.y - currentY) < 48) {
      if (targetIndexRef.current >= stops.length - 1) {
        // Restart from top if user clicked Resume at the very end
        travelToStop(0);
      } else if (dwellElapsedRef.current > 0 && dwellElapsedRef.current < currentTarget.dwellMs - 400) {
        beginDwell(targetIndexRef.current, dwellElapsedRef.current);
      } else {
        travelToStop(targetIndexRef.current + 1);
      }
      return;
    }

    // Otherwise glide smoothly to the next stop ahead of where the user scrolled
    const nextIdx = findNextTourStopIndex(currentY, stops);
    travelToStop(nextIdx);
  }, [beginDwell, syncMagneticSuppression, travelToStop]);

  const togglePause = useCallback(() => {
    if (statusRef.current === 'playing') {
      pauseTour();
    } else if (statusRef.current === 'paused') {
      resumeTour();
    } else {
      startTour();
    }
  }, [pauseTour, resumeTour, startTour]);

  const nextStop = useCallback(() => {
    if (typeof window === 'undefined') return;
    const stops = collectGuidedTourStops();
    stopsRef.current = stops;
    setTotalStops(stops.length);
    if (stops.length === 0) return;

    const nextIdx =
      statusRef.current === 'idle'
        ? findNextTourStopIndex(window.scrollY || 0, stops)
        : Math.min(stops.length - 1, targetIndexRef.current + 1);

    statusRef.current = 'playing';
    setStatus('playing');
    syncMagneticSuppression('playing');
    travelToStop(nextIdx);
  }, [syncMagneticSuppression, travelToStop]);

  // Refresh stop coordinates if Path 1 / Path 2 order changes while tour is open
  useEffect(() => {
    if (statusRef.current === 'idle') return;
    const raf = window.requestAnimationFrame(() => {
      const stops = collectGuidedTourStops();
      stopsRef.current = stops;
      setTotalStops(stops.length);
      if (statusRef.current === 'paused' && stops.length > 0) {
        const closest = findClosestTourStopIndex(window.scrollY || 0, stops);
        targetIndexRef.current = closest;
        setCurrentStopIndex(closest);
        setCurrentStopLabel(stops[closest].label);
      }
    });
    return () => window.cancelAnimationFrame(raf);
  }, [selectedNextRiver]);

  // Instant user control: pause immediately on wheel, touchmove, Escape, or interactive widget use
  useEffect(() => {
    if (status === 'idle' || typeof window === 'undefined') return;

    const handleWheel = () => {
      if (statusRef.current === 'playing') pauseTour();
    };

    const handleTouchMove = () => {
      if (statusRef.current === 'playing') pauseTour();
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (statusRef.current === 'playing' && TOUR_PAUSE_KEYS.has(event.key)) {
        pauseTour();
      }
    };

    const handlePointerDown = (event: PointerEvent) => {
      if (statusRef.current === 'playing' && isInteractivePageControl(event.target)) {
        pauseTour();
      }
    };

    const handleInput = (event: Event) => {
      if (statusRef.current === 'playing' && !isTourControlElement(event.target)) {
        pauseTour();
      }
    };

    // Keep HUD label synced when paused and user scrolls manually
    const handleScrollWhilePaused = () => {
      if (statusRef.current !== 'paused' || stopsRef.current.length === 0) return;
      const closest = findClosestTourStopIndex(window.scrollY || 0, stopsRef.current);
      if (closest !== targetIndexRef.current) {
        targetIndexRef.current = closest;
        setCurrentStopIndex(closest);
        setCurrentStopLabel(stopsRef.current[closest].label);
      }
    };

    window.addEventListener('wheel', handleWheel, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: true });
    window.addEventListener('keydown', handleKeyDown, { passive: true });
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    window.addEventListener('input', handleInput, { passive: true });
    window.addEventListener('scroll', handleScrollWhilePaused, { passive: true });

    return () => {
      window.removeEventListener('wheel', handleWheel);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('input', handleInput);
      window.removeEventListener('scroll', handleScrollWhilePaused);
    };
  }, [status, pauseTour]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      cancelFrame();
      setMagneticSnapSuppressed(false);
    };
  }, [cancelFrame]);

  return {
    status,
    phase,
    isActive: status !== 'idle',
    isPlaying: status === 'playing',
    isPaused: status === 'paused',
    currentStopIndex,
    totalStops,
    currentStopLabel,
    dwellProgress,
    startTour,
    pauseTour,
    resumeTour,
    togglePause,
    nextStop,
    stopTour,
  };
}
