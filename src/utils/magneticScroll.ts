import { useEffect, useRef } from 'react';
import {
  clamp,
  computeBendCenterProgress,
  DIAGNOSTIC_STOP_WINDOWS,
  REALITY_BEAT_WINDOWS,
  RevealWindow,
  RIVER_BEND_WINDOWS,
} from './scrollMath';
import { RiverChoice } from './riverRouting';

export type MagneticStopKind =
  | 'hero'
  | 'reality-beat'
  | 'research'
  | 'fork'
  | 'river-bend'
  | 'diagnostic-stop'
  | 'footer';

export interface MagneticStop {
  id: string;
  y: number;
  kind: MagneticStopKind;
  captureMinY?: number;
  captureMaxY?: number;
}

export interface SpringScrollOptions {
  /** Spring stiffness (default 110 for weighty, cushiony glide) */
  stiffness?: number;
  /** Spring damping (default 17 -> ζ ≈ 0.81 slightly underdamped ~6-10px settle) */
  damping?: number;
  /** Spring mass (default 1) */
  mass?: number;
  /** Maximum cushiony overshoot in CSS pixels (default 9px) */
  maxOvershootPx?: number;
  onComplete?: () => void;
  onCancel?: () => void;
}

export interface SpringStepResult {
  position: number;
  velocity: number;
  settled: boolean;
}

export interface MagneticGuardContext {
  prefersReducedMotion: boolean;
  isTouchActive: boolean;
  isEditableFocused: boolean;
  isDialogOpen: boolean;
  isProgrammaticScroll: boolean;
  currentY: number;
  footerTopY: number | null;
}

export interface StickyTrackDescriptor {
  idPrefix: string;
  kind: Extract<MagneticStopKind, 'reality-beat' | 'river-bend' | 'diagnostic-stop'>;
  trackTop: number;
  trackHeight: number;
  windows: readonly RevealWindow[];
}

export const DEFAULT_SPRING_STIFFNESS = 110;
export const DEFAULT_SPRING_DAMPING = 17;
export const DEFAULT_SPRING_MASS = 1;
export const DEFAULT_MAX_OVERSHOOT_PX = 9;
export const MAGNETIC_DEADZONE_PX = 8;
export const MAGNETIC_IDLE_DELAY_MS = 160;
export const MAGNETIC_CAPTURE_GAP_RATIO = 0.34;

const CANCEL_KEYS = new Set([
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
 * Pure semi-implicit Euler spring step with sub-stepping for framerate independence.
 * Produces a slightly underdamped (~6-10px) cushiony settle without jitter.
 */
export function stepSpringScroll(
  current: number,
  target: number,
  velocity: number,
  dtSeconds: number,
  options: {
    stiffness?: number;
    damping?: number;
    mass?: number;
    direction?: number;
    maxOvershootPx?: number;
  } = {}
): SpringStepResult {
  const stiffness = options.stiffness ?? DEFAULT_SPRING_STIFFNESS;
  const damping = options.damping ?? DEFAULT_SPRING_DAMPING;
  const mass = Math.max(0.1, options.mass ?? DEFAULT_SPRING_MASS);
  const maxOvershootPx = Math.max(0, options.maxOvershootPx ?? DEFAULT_MAX_OVERSHOOT_PX);
  const safeDt = clamp(dtSeconds, 0.001, 0.05);

  // Sub-step into <= 8ms increments so 30Hz/60Hz/120Hz produce identical curves
  const subSteps = Math.max(1, Math.ceil(safeDt / 0.008));
  const subDt = safeDt / subSteps;

  let pos = current;
  let vel = velocity;
  const dir = options.direction ?? Math.sign(target - current);

  for (let i = 0; i < subSteps; i++) {
    const displacement = pos - target;
    const accel = (-stiffness * displacement - damping * vel) / mass;
    vel += accel * subDt;
    pos += vel * subDt;

    // Softly bound overshoot on long jumps so landing stays a gentle ~6-10px cushion
    if (dir !== 0 && maxOvershootPx > 0) {
      const overshoot = (pos - target) * dir;
      if (overshoot > maxOvershootPx) {
        pos = target + dir * maxOvershootPx;
        if (vel * dir > 0) {
          vel *= -0.18;
        }
      }
    }
  }

  const remaining = Math.abs(target - pos);
  if (remaining < 0.55 && Math.abs(vel) < 6) {
    return { position: target, velocity: 0, settled: true };
  }

  return { position: pos, velocity: vel, settled: false };
}

/**
 * Builds magnetic stop points for a sticky scroll-scrubbed track from its reveal windows.
 */
export function buildStickyTrackStops(
  descriptor: StickyTrackDescriptor,
  viewportHeight: number
): MagneticStop[] {
  const { idPrefix, kind, trackTop, trackHeight, windows } = descriptor;
  const scrollable = Math.max(1, trackHeight - viewportHeight);

  return windows.map((win, idx) => {
    const centerProgress = computeBendCenterProgress(idx, windows);
    const windowWidth = Math.max(0.02, win.end - win.start);
    const softMargin = windowWidth * 0.16;

    return {
      id: `${idPrefix}-${idx}`,
      kind,
      y: Math.round(trackTop + centerProgress * scrollable),
      captureMinY: Math.round(trackTop + clamp(win.start - softMargin, 0, 1) * scrollable),
      captureMaxY: Math.round(trackTop + clamp(win.end + softMargin, 0, 1) * scrollable),
    };
  });
}

/**
 * Finds the nearest magnetic stop point and returns it ONLY when `currentY` lies inside
 * that stop's soft magnetic capture zone (within ~34% of the gap to the adjacent stop or
 * inside/near a sticky card's reveal window) AND at least `8px` away from dead-center.
 */
export function findNearestMagneticStop(
  currentY: number,
  stops: readonly MagneticStop[],
  viewportHeight: number
): MagneticStop | null {
  if (!Number.isFinite(currentY) || stops.length === 0) return null;

  const sorted = [...stops].sort((a, b) => a.y - b.y);
  let nearestIdx = 0;
  let nearestDist = Math.abs(sorted[0].y - currentY);

  for (let i = 1; i < sorted.length; i++) {
    const d = Math.abs(sorted[i].y - currentY);
    if (d < nearestDist) {
      nearestDist = d;
      nearestIdx = i;
    }
  }

  const nearest = sorted[nearestIdx];

  // Already resting on dead-center
  if (nearestDist < MAGNETIC_DEADZONE_PX) {
    return null;
  }

  // 1. Explicit sticky reveal window capture bounds
  if (
    typeof nearest.captureMinY === 'number' &&
    typeof nearest.captureMaxY === 'number' &&
    currentY >= nearest.captureMinY &&
    currentY <= nearest.captureMaxY
  ) {
    return nearest;
  }

  // 2. Soft magnetic capture zone (~34% of gap to adjacent stop on the side of currentY)
  const safeVh = Math.max(320, Number.isFinite(viewportHeight) ? viewportHeight : 900);
  let adjacentGap = safeVh;

  if (currentY < nearest.y && nearestIdx > 0) {
    adjacentGap = Math.max(1, nearest.y - sorted[nearestIdx - 1].y);
  } else if (currentY > nearest.y && nearestIdx < sorted.length - 1) {
    adjacentGap = Math.max(1, sorted[nearestIdx + 1].y - nearest.y);
  } else if (nearestIdx > 0) {
    adjacentGap = Math.max(1, nearest.y - sorted[nearestIdx - 1].y);
  } else if (sorted.length > 1) {
    adjacentGap = Math.max(1, sorted[1].y - nearest.y);
  }

  const maxCaptureRadius = Math.min(
    adjacentGap * MAGNETIC_CAPTURE_GAP_RATIO,
    Math.max(safeVh * 0.55, 420)
  );

  if (nearestDist <= maxCaptureRadius) {
    return nearest;
  }

  return null;
}

/**
 * Pure safety-guard evaluator: returns true when automatic magnetic snapping MUST be suppressed.
 */
export function shouldSuppressMagneticSnap(ctx: MagneticGuardContext): boolean {
  if (ctx.prefersReducedMotion) return true;
  if (ctx.isTouchActive) return true;
  if (ctx.isEditableFocused) return true;
  if (ctx.isDialogOpen) return true;
  if (ctx.isProgrammaticScroll) return true;
  if (ctx.footerTopY !== null && ctx.currentY > ctx.footerTopY + 12) return true;
  return false;
}

/**
 * Checks whether an element is an editable form control where snapping must never interfere.
 */
export function isEditableElement(el: Element | null): boolean {
  if (!el) return false;
  const tag = el.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
  if (el instanceof HTMLElement && el.isContentEditable) return true;
  return false;
}

// ============================================================================
// Active 60fps Spring Scroll Animator (Browser Runtime)
// ============================================================================

interface ActiveSpringState {
  rafId: number | null;
  cleanupListeners: () => void;
  cancelled: boolean;
}

let activeSpring: ActiveSpringState | null = null;
let programmaticScrollFlag = false;
let programmaticGraceTimeout: number | null = null;

function setProgrammaticFlag(active: boolean) {
  if (typeof window === 'undefined') return;
  if (programmaticGraceTimeout !== null) {
    window.clearTimeout(programmaticGraceTimeout);
    programmaticGraceTimeout = null;
  }

  if (active) {
    programmaticScrollFlag = true;
  } else {
    // Keep a short 80ms grace window so trailing browser scroll events from the final
    // programmatic scrollTo frame don't re-trigger the idle snap timer.
    programmaticGraceTimeout = window.setTimeout(() => {
      programmaticScrollFlag = false;
      programmaticGraceTimeout = null;
    }, 80);
  }
}

export function isProgrammaticSpringScrollActive(): boolean {
  return programmaticScrollFlag;
}

export function cancelActiveSpringScroll(): void {
  if (!activeSpring) return;
  const current = activeSpring;
  activeSpring = null;
  current.cancelled = true;
  if (current.rafId !== null && typeof window !== 'undefined') {
    window.cancelAnimationFrame(current.rafId);
  }
  current.cleanupListeners();
  setProgrammaticFlag(false);
}

function prefersReducedMotionNow(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Smoothly animates `window.scrollY` to `targetY` using a 60fps slightly underdamped spring.
 * Cancels immediately on any user wheel, touch, pointer, or keyboard scroll input.
 */
export function springScrollTo(targetY: number, options: SpringScrollOptions = {}): () => void {
  if (typeof window === 'undefined') return () => {};

  cancelActiveSpringScroll();

  const maxScrollY = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
  const clampedTarget = clamp(Math.round(targetY), 0, maxScrollY);
  const startY = window.scrollY;

  if (prefersReducedMotionNow() || Math.abs(clampedTarget - startY) < 1) {
    setProgrammaticFlag(true);
    window.scrollTo({ top: clampedTarget, behavior: 'auto' });
    setProgrammaticFlag(false);
    options.onComplete?.();
    return () => {};
  }

  const stiffness = options.stiffness ?? DEFAULT_SPRING_STIFFNESS;
  const damping = options.damping ?? DEFAULT_SPRING_DAMPING;
  const mass = options.mass ?? DEFAULT_SPRING_MASS;
  const maxOvershootPx = options.maxOvershootPx ?? DEFAULT_MAX_OVERSHOOT_PX;
  const direction = Math.sign(clampedTarget - startY);

  let position = startY;
  let velocity = 0;
  let lastTime = performance.now();

  const handleUserInterrupt = () => {
    if (!state.cancelled) {
      cancelActiveSpringScroll();
      options.onCancel?.();
    }
  };

  const handleKeyDown = (event: KeyboardEvent) => {
    if (CANCEL_KEYS.has(event.key)) {
      handleUserInterrupt();
    }
  };

  const cleanupListeners = () => {
    window.removeEventListener('wheel', handleUserInterrupt);
    window.removeEventListener('touchstart', handleUserInterrupt);
    window.removeEventListener('touchmove', handleUserInterrupt);
    window.removeEventListener('pointerdown', handleUserInterrupt);
    window.removeEventListener('keydown', handleKeyDown);
  };

  const state: ActiveSpringState = {
    rafId: null,
    cleanupListeners,
    cancelled: false,
  };

  activeSpring = state;
  setProgrammaticFlag(true);

  window.addEventListener('wheel', handleUserInterrupt, { passive: true });
  window.addEventListener('touchstart', handleUserInterrupt, { passive: true });
  window.addEventListener('touchmove', handleUserInterrupt, { passive: true });
  window.addEventListener('pointerdown', handleUserInterrupt, { passive: true });
  window.addEventListener('keydown', handleKeyDown, { passive: true });

  const tick = (now: number) => {
    if (state.cancelled) return;

    const dt = Math.min(0.05, Math.max(0.004, (now - lastTime) / 1000));
    lastTime = now;

    const step = stepSpringScroll(position, clampedTarget, velocity, dt, {
      stiffness,
      damping,
      mass,
      direction,
      maxOvershootPx,
    });

    position = step.position;
    velocity = step.velocity;

    window.scrollTo({ top: position, behavior: 'auto' });

    if (step.settled) {
      window.scrollTo({ top: clampedTarget, behavior: 'auto' });
      if (activeSpring === state) {
        activeSpring = null;
      }
      cleanupListeners();
      setProgrammaticFlag(false);
      options.onComplete?.();
      return;
    }

    state.rafId = window.requestAnimationFrame(tick);
  };

  state.rafId = window.requestAnimationFrame(tick);

  return () => {
    if (activeSpring === state) {
      cancelActiveSpringScroll();
    }
  };
}

/**
 * Resolves an in-page hash anchor (e.g. `#path-1`, `#find-your-fit`, `#river-fork`, `#book-call`, `#top`)
 * to its exact magnetic stop Y coordinate and glides there with `springScrollTo`.
 */
export function resolveAnchorTargetY(hash: string): number | null {
  if (typeof window === 'undefined') return null;
  const cleanId = hash.replace(/^#/, '');
  if (!cleanId || cleanId === 'top') return 0;

  const vh = window.innerHeight || 900;

  const resolveStickyFirstStop = (selector: string, windows: readonly RevealWindow[]): number | null => {
    const el = document.querySelector<HTMLElement>(selector);
    if (!el) return null;
    const trackTop = el.getBoundingClientRect().top + window.scrollY;
    const scrollable = Math.max(1, el.offsetHeight - vh);
    const center = computeBendCenterProgress(0, windows);
    return Math.round(trackTop + center * scrollable);
  };

  if (cleanId === 'why-ai' || cleanId === 'reality-check-visual') {
    return resolveStickyFirstStop('#reality-check-visual', REALITY_BEAT_WINDOWS);
  }
  if (cleanId === 'path-1') {
    return resolveStickyFirstStop('#path-1', RIVER_BEND_WINDOWS);
  }
  if (cleanId === 'path-2') {
    return resolveStickyFirstStop('#path-2', RIVER_BEND_WINDOWS);
  }
  if (cleanId === 'find-your-fit') {
    return resolveStickyFirstStop('#find-your-fit', DIAGNOSTIC_STOP_WINDOWS);
  }

  const targetEl = document.getElementById(cleanId);
  if (!targetEl) return null;
  return Math.round(targetEl.getBoundingClientRect().top + window.scrollY);
}

/**
 * Smoothly springs to an in-page hash anchor (`#top`, `#why-ai`, `#path-1`, `#path-2`, `#find-your-fit`, `#book-call`).
 */
export function springScrollToHash(hash: string, options?: SpringScrollOptions): boolean {
  const targetY = resolveAnchorTargetY(hash);
  if (targetY === null) return false;
  springScrollTo(targetY, options);
  return true;
}

// ============================================================================
// Page-Wide DOM Stop Collector & `useMagneticScroll` Hook
// ============================================================================

export function collectPageMagneticStops(): {
  stops: MagneticStop[];
  footerTopY: number | null;
} {
  if (typeof window === 'undefined') return { stops: [], footerTopY: null };

  const vh = window.innerHeight || 900;
  const stops: MagneticStop[] = [];
  let footerTopY: number | null = null;

  const getAbsTop = (el: HTMLElement) => Math.round(el.getBoundingClientRect().top + window.scrollY);

  // 1. LivingHero top (y = 0)
  stops.push({ id: 'hero-top', kind: 'hero', y: 0 });

  // 2. RealityCheckSection — Beat 01 & Beat 02 centers + research stage header
  const realityTrack = document.getElementById('reality-check-visual');
  if (realityTrack) {
    stops.push(
      ...buildStickyTrackStops(
        {
          idPrefix: 'reality-beat',
          kind: 'reality-beat',
          trackTop: getAbsTop(realityTrack),
          trackHeight: realityTrack.offsetHeight,
          windows: REALITY_BEAT_WINDOWS,
        },
        vh
      )
    );
  }

  const researchStage = document.querySelector<HTMLElement>('[data-testid="research-stage"]');
  if (researchStage) {
    stops.push({
      id: 'research-header',
      kind: 'research',
      y: getAbsTop(researchStage),
    });
  }

  // 3. RiverForkSection stage top
  const riverFork = document.getElementById('river-fork');
  if (riverFork) {
    stops.push({
      id: 'river-fork',
      kind: 'fork',
      y: getAbsTop(riverFork),
    });
  }

  // 4 & 5. Active first & second RiverJourneySection blocks in current DOM order
  const riverTracks = document.querySelectorAll<HTMLElement>('#path-1, #path-2');
  riverTracks.forEach((track) => {
    stops.push(
      ...buildStickyTrackStops(
        {
          idPrefix: `${track.id}-bend`,
          kind: 'river-bend',
          trackTop: getAbsTop(track),
          trackHeight: track.offsetHeight,
          windows: RIVER_BEND_WINDOWS,
        },
        vh
      )
    );
  });

  // 6. DiagnosticSection (Bottom Lake) — all 5 stops
  const diagnosticTrack = document.getElementById('find-your-fit');
  if (diagnosticTrack) {
    stops.push(
      ...buildStickyTrackStops(
        {
          idPrefix: 'diagnostic-stop',
          kind: 'diagnostic-stop',
          trackTop: getAbsTop(diagnosticTrack),
          trackHeight: diagnosticTrack.offsetHeight,
          windows: DIAGNOSTIC_STOP_WINDOWS,
        },
        vh
      )
    );
  }

  // 7. ConsultationFooter top
  const footerSection = document.getElementById('book-call');
  if (footerSection) {
    footerTopY = getAbsTop(footerSection);
    stops.push({
      id: 'consultation-footer',
      kind: 'footer',
      y: footerTopY,
    });
  }

  stops.sort((a, b) => a.y - b.y);
  return { stops, footerTopY };
}

/**
 * Mounts once at the app root (`App.tsx`). Re-computes magnetic stop coordinates on resize,
 * layout changes, and whenever `selectedNextRiver` reorders Path 1 / Path 2.
 * After ~160ms of scroll idle with no active touch contact, softly pulls `window.scrollY`
 * into the nearest magnetic stop if within its capture zone and all safety guards pass.
 */
export function useMagneticScroll(selectedNextRiver: RiverChoice): void {
  const stopsRef = useRef<MagneticStop[]>([]);
  const footerTopRef = useRef<number | null>(null);
  const touchActiveRef = useRef(false);
  const idleTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const refreshStops = () => {
      const { stops, footerTopY } = collectPageMagneticStops();
      stopsRef.current = stops;
      footerTopRef.current = footerTopY;
    };

    // Wait a frame after river reorder so DOM geometry has committed
    const initRaf = window.requestAnimationFrame(refreshStops);

    const clearIdleTimer = () => {
      if (idleTimerRef.current !== null) {
        window.clearTimeout(idleTimerRef.current);
        idleTimerRef.current = null;
      }
    };

    const runMagneticSettle = () => {
      idleTimerRef.current = null;
      refreshStops();

      const currentY = window.scrollY;
      const suppress = shouldSuppressMagneticSnap({
        prefersReducedMotion: prefersReducedMotionNow(),
        isTouchActive: touchActiveRef.current,
        isEditableFocused: isEditableElement(document.activeElement),
        isDialogOpen: document.querySelector('[role="dialog"]') !== null,
        isProgrammaticScroll: isProgrammaticSpringScrollActive(),
        currentY,
        footerTopY: footerTopRef.current,
      });

      if (suppress) return;

      const targetStop = findNearestMagneticStop(
        currentY,
        stopsRef.current,
        window.innerHeight || 900
      );

      if (!targetStop) return;

      springScrollTo(targetStop.y);
    };

    const scheduleIdleSettle = () => {
      clearIdleTimer();
      if (isProgrammaticSpringScrollActive() || touchActiveRef.current) return;
      idleTimerRef.current = window.setTimeout(runMagneticSettle, MAGNETIC_IDLE_DELAY_MS);
    };

    const onScroll = () => {
      if (isProgrammaticSpringScrollActive()) return;
      scheduleIdleSettle();
    };

    const onTouchStart = () => {
      touchActiveRef.current = true;
      clearIdleTimer();
    };

    const onTouchEnd = () => {
      touchActiveRef.current = false;
      scheduleIdleSettle();
    };

    const onResize = () => {
      refreshStops();
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchend', onTouchEnd, { passive: true });
    window.addEventListener('touchcancel', onTouchEnd, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined' && document.body) {
      resizeObserver = new ResizeObserver(() => {
        refreshStops();
      });
      resizeObserver.observe(document.body);
    }

    return () => {
      window.cancelAnimationFrame(initRaf);
      clearIdleTimer();
      cancelActiveSpringScroll();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('touchcancel', onTouchEnd);
      window.removeEventListener('resize', onResize);
      resizeObserver?.disconnect();
    };
  }, [selectedNextRiver]);
}
