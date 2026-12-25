import { useCallback, useEffect, useRef, useState } from 'react';
import { clamp } from './scrollMath';
import { cancelActiveSpringScroll, setMagneticSnapSuppressed } from './magneticScroll';

export type GuidedTourStatus = 'idle' | 'playing';

export interface GuidedTourController {
  status: GuidedTourStatus;
  isActive: boolean;
  isPlaying: boolean;
  startTour: () => void;
  stopTour: () => void;
}

/** Smooth ramp-in duration (ms) when starting the auto-scroll from rest. */
export const TOUR_RAMP_IN_MS = 900;

/** Smooth deceleration distance (px) right before reaching the consultation form at the bottom. */
export const TOUR_RAMP_OUT_PX = 320;

/** Minimum cruise speed (px/sec) so scroll-scrubbed river/lake canvases glide like video. */
export const TOUR_MIN_SPEED_PX_PER_SEC = 230;

/** Viewport-proportional cruise speed factor (vh per second). */
export const TOUR_VH_PER_SEC = 0.34;

const TOUR_STOP_KEYS = new Set([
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
 * Computes the steady video-like cruise speed in px/sec scaled to viewport height.
 */
export function computeTourCruiseSpeed(viewportHeight: number): number {
  const safeVh = Number.isFinite(viewportHeight) && viewportHeight > 0 ? viewportHeight : 900;
  return Math.max(TOUR_MIN_SPEED_PX_PER_SEC, Math.round(safeVh * TOUR_VH_PER_SEC));
}

/**
 * Smoothstep easing curve for gentle start/end velocity ramps.
 */
export function smoothstep01(t: number): number {
  const x = clamp(t, 0, 1);
  return x * x * (3 - 2 * x);
}

/**
 * Computes instantaneous scroll velocity (px/sec) with a gentle ramp-in at start
 * and a soft ease-out as we approach the destination Y.
 */
export function computeContinuousTourVelocity(
  elapsedMs: number,
  remainingPx: number,
  cruiseSpeedPxPerSec: number
): number {
  if (remainingPx <= 0.5 || cruiseSpeedPxPerSec <= 0) return 0;
  const rampIn = smoothstep01(elapsedMs / TOUR_RAMP_IN_MS);
  const rampOut =
    remainingPx < TOUR_RAMP_OUT_PX
      ? Math.max(0.18, smoothstep01(remainingPx / TOUR_RAMP_OUT_PX))
      : 1;
  return cruiseSpeedPxPerSec * Math.max(0.12, rampIn) * rampOut;
}

function getTourEndY(): number {
  if (typeof window === 'undefined' || typeof document === 'undefined') return 0;
  const maxScrollY = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
  const consultEl =
    document.getElementById('consultation') ?? document.getElementById('book-call');
  if (!consultEl) return maxScrollY;
  const consultTop = Math.round(consultEl.getBoundingClientRect().top + window.scrollY);
  return clamp(consultTop, 0, maxScrollY);
}

function prefersReducedMotionNow(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Simple, continuous, video-like Guided Tour auto-scroll hook.
 * - Starts from the top of the page when clicked.
 * - Glides smoothly down the entire page with zero pauses at cards.
 * - Any manual scroll, touch, key press, or interactive click stops the guide completely
 *   (no pause/resume state — return to the top to start it again).
 */
export function useGuidedTour(): GuidedTourController {
  const [status, setStatus] = useState<GuidedTourStatus>('idle');

  const statusRef = useRef<GuidedTourStatus>('idle');
  const rafIdRef = useRef<number | null>(null);
  const lastAppliedYRef = useRef<number>(0);

  const cancelFrame = useCallback(() => {
    if (rafIdRef.current !== null && typeof window !== 'undefined') {
      window.cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
    }
  }, []);

  const stopTour = useCallback(() => {
    cancelFrame();
    if (statusRef.current !== 'idle') {
      statusRef.current = 'idle';
      setStatus('idle');
    }
    setMagneticSnapSuppressed(false);
  }, [cancelFrame]);

  const startTour = useCallback(() => {
    if (typeof window === 'undefined') return;

    cancelFrame();
    cancelActiveSpringScroll(true);

    const endY = getTourEndY();
    if (endY <= 2) return;

    // Respect prefers-reduced-motion by jumping cleanly to the first section without auto-scroll
    if (prefersReducedMotionNow()) {
      window.scrollTo({ top: endY, behavior: 'auto' });
      return;
    }

    // If user is already at/past the end, restart from the top
    let virtualY = window.scrollY >= endY - 40 ? 0 : window.scrollY;
    if (virtualY === 0 && window.scrollY > 0) {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
    lastAppliedYRef.current = virtualY;

    statusRef.current = 'playing';
    setStatus('playing');
    setMagneticSnapSuppressed(true);

    const startedAt = performance.now();
    let lastTime = startedAt;

    const tick = (now: number) => {
      if (statusRef.current !== 'playing') return;

      // Detect manual scrollbar drag or external scroll jump
      if (Math.abs(window.scrollY - lastAppliedYRef.current) > 16) {
        stopTour();
        return;
      }

      const dt = Math.min(0.05, Math.max(0.004, (now - lastTime) / 1000));
      lastTime = now;

      const currentEndY = getTourEndY();
      const remaining = currentEndY - virtualY;

      if (remaining <= 1) {
        window.scrollTo({ top: currentEndY, behavior: 'auto' });
        lastAppliedYRef.current = window.scrollY;
        stopTour();
        return;
      }

      const cruiseSpeed = computeTourCruiseSpeed(window.innerHeight || 900);
      const velocity = computeContinuousTourVelocity(now - startedAt, remaining, cruiseSpeed);
      virtualY = Math.min(currentEndY, virtualY + velocity * dt);

      window.scrollTo({ top: virtualY, behavior: 'auto' });
      lastAppliedYRef.current = window.scrollY;

      rafIdRef.current = window.requestAnimationFrame(tick);
    };

    rafIdRef.current = window.requestAnimationFrame(tick);
  }, [cancelFrame, stopTour]);

  // Any manual scroll, touch, key press, or pointer interaction stops the guide entirely
  useEffect(() => {
    if (status !== 'playing' || typeof window === 'undefined') return;

    const handleWheel = () => stopTour();
    const handleTouchStart = () => stopTour();
    const handleKeyDown = (event: KeyboardEvent) => {
      if (TOUR_STOP_KEYS.has(event.key)) {
        stopTour();
      }
    };
    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target;
      if (target instanceof Element && target.closest('[data-tour-control="true"]')) {
        return;
      }
      stopTour();
    };

    window.addEventListener('wheel', handleWheel, { passive: true });
    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('keydown', handleKeyDown, { passive: true });
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });

    return () => {
      window.removeEventListener('wheel', handleWheel);
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('pointerdown', handlePointerDown);
    };
  }, [status, stopTour]);

  useEffect(() => {
    return () => {
      cancelFrame();
      setMagneticSnapSuppressed(false);
    };
  }, [cancelFrame]);

  return {
    status,
    isActive: status === 'playing',
    isPlaying: status === 'playing',
    startTour,
    stopTour,
  };
}
