/**
 * Pure scroll-scrubbed frame sequence and river-bend interpolation helpers.
 */

export interface RevealWindow {
  start: number;
  end: number;
}

/**
 * Alternating open-river travel zones and card reveal windows for the 4-bend river journeys:
 * - 0.00 - 0.07: pure open river upstream
 * - 0.07 - 0.23: Bend 01 active
 * - 0.23 - 0.31: pure open river travel to Bend 02
 * - 0.31 - 0.47: Bend 02 active
 * - 0.47 - 0.55: pure open river travel to Bend 03
 * - 0.55 - 0.71: Bend 03 active
 * - 0.71 - 0.79: pure open river travel to Bend 04
 * - 0.79 - 0.94: Bend 04 active
 * - 0.94 - 1.00: pure open river exit
 */
export const RIVER_BEND_WINDOWS: readonly RevealWindow[] = [
  { start: 0.07, end: 0.23 },
  { start: 0.31, end: 0.47 },
  { start: 0.55, end: 0.71 },
  { start: 0.79, end: 0.94 },
];

/**
 * Alternating open-lake travel zones and beat reveal windows for the 2-beat Reality Check visual:
 * - 0.00 - 0.12: pure glowing twilight lake
 * - 0.12 - 0.45: Beat 01 (What AI Helps With Today)
 * - 0.45 - 0.55: pure glowing twilight lake transition
 * - 0.55 - 0.88: Beat 02 (What AI Is Not)
 * - 0.88 - 1.00: pure glowing twilight lake exit
 */
export const REALITY_BEAT_WINDOWS: readonly RevealWindow[] = [
  { start: 0.12, end: 0.45 },
  { start: 0.55, end: 0.88 },
];

/**
 * Alternating open-lake travel zones and 5 stop reveal windows for the Bottom Lake Bundle & Decision Guide:
 * - 0.00 - 0.05: open glowing lake
 * - 0.05 - 0.19: Stop 01 — Website + AI Bundle Intro Card (first bundle mention on the site)
 * - 0.19 - 0.24: open glowing lake transition
 * - 0.24 - 0.38: Stop 02 — Interactive Bundle & Fit Builder
 * - 0.38 - 0.43: open glowing lake transition
 * - 0.43 - 0.57: Stop 03 — Website + AI Bundle Comparison Matrix
 * - 0.57 - 0.62: open glowing lake transition
 * - 0.62 - 0.76: Stop 04 — Real Workweek Scenarios (Before / After)
 * - 0.76 - 0.81: open glowing lake transition
 * - 0.81 - 0.95: Stop 05 — "Before You Spend a Dollar on AI" Owner Checklist
 * - 0.95 - 1.00: open glowing lake exit
 */
export const DIAGNOSTIC_STOP_WINDOWS: readonly RevealWindow[] = [
  { start: 0.05, end: 0.19 },
  { start: 0.24, end: 0.38 },
  { start: 0.43, end: 0.57 },
  { start: 0.62, end: 0.76 },
  { start: 0.81, end: 0.95 },
];

export function clamp(value: number, min: number, max: number): number {
  if (Number.isNaN(value)) return min;
  if (value < min) return min;
  if (value > max) return max;
  return value;
}

export function lerp(current: number, target: number, factor: number): number {
  return current + (target - current) * clamp(factor, 0, 1);
}

/**
 * Computes normalized scroll progress [0, 1] for a sticky scroll track.
 */
export function computeScrollProgress(
  rectTop: number,
  trackHeight: number,
  viewportHeight: number
): number {
  const scrollableDistance = trackHeight - viewportHeight;
  if (scrollableDistance <= 0) {
    return rectTop <= 0 ? 1 : 0;
  }
  if (rectTop >= 0) return 0;
  return clamp(-rectTop / scrollableDistance, 0, 1);
}

/**
 * Maps normalized progress [0, 1] directly to a 0-based frame index [0 .. frameCount - 1].
 */
export function computeFrameIndex(progress: number, frameCount: number): number {
  if (!Number.isFinite(frameCount) || frameCount <= 1) return 0;
  const count = Math.floor(frameCount);
  return Math.round(clamp(progress, 0, 1) * (count - 1));
}

/**
 * Builds the 1-based padded WebP frame URL with ?v=5 cache-buster for RealESRGAN_x4plus frames:
 * e.g. buildFrameUrl('/media/frames/river-red', 0) -> '/media/frames/river-red/0001.webp?v=5'
 */
export function buildFrameUrl(frameFolder: string, zeroBasedIndex: number): string {
  const cleanFolder = frameFolder.replace(/\/+$/, '');
  const oneBased = Math.max(1, Math.floor(zeroBasedIndex) + 1);
  return `${cleanFolder}/${String(oneBased).padStart(4, '0')}.webp?v=5`;
}

export interface ProgressiveLoadPlan {
  pass1: number[];
  pass2: number[];
  pass3: number[];
}

/**
 * Splits 0-based frame indices into 3 progressive preload passes:
 * - pass1: frame index 0 (0001.webp)
 * - pass2: every `stride`th frame after 0 (indices 4, 8, 12, ... -> frames 5, 9, 13, ...)
 * - pass3: all remaining frame indices stepped by `step` (1 on desktop = 240 frames, 2 on mobile = 120 frames)
 */
export function buildProgressiveLoadPlan(
  frameCount: number,
  stride = 4,
  step = 1
): ProgressiveLoadPlan {
  const count = Math.max(0, Math.floor(frameCount));
  if (count === 0) {
    return { pass1: [], pass2: [], pass3: [] };
  }

  const safeStep = Math.max(1, Math.floor(step));
  const safeStride = Math.max(safeStep * 2, Math.floor(stride));
  const pass1 = [0];
  const pass2: number[] = [];
  const pass3: number[] = [];

  for (let i = safeStep; i < count; i += safeStep) {
    if (i % safeStride === 0) {
      pass2.push(i);
    } else {
      pass3.push(i);
    }
  }

  return { pass1, pass2, pass3 };
}

/**
 * Finds the nearest already-loaded frame index to `targetIndex`, or -1 if none are loaded yet.
 */
export function findNearestLoadedFrameIndex(
  targetIndex: number,
  isLoaded: (index: number) => boolean,
  frameCount: number
): number {
  const count = Math.max(0, Math.floor(frameCount));
  if (count === 0) return -1;

  const target = clamp(Math.round(targetIndex), 0, count - 1);
  if (isLoaded(target)) return target;

  for (let offset = 1; offset < count; offset++) {
    const prev = target - offset;
    if (prev >= 0 && isLoaded(prev)) return prev;
    const next = target + offset;
    if (next < count && isLoaded(next)) return next;
  }

  return -1;
}

export interface ObjectCoverRect {
  dx: number;
  dy: number;
  dWidth: number;
  dHeight: number;
}

/**
 * Computes full-bleed centered `object-cover` destination coordinates for drawImage().
 */
export function computeObjectCoverRect(
  sourceWidth: number,
  sourceHeight: number,
  targetWidth: number,
  targetHeight: number
): ObjectCoverRect {
  if (sourceWidth <= 0 || sourceHeight <= 0 || targetWidth <= 0 || targetHeight <= 0) {
    return { dx: 0, dy: 0, dWidth: targetWidth, dHeight: targetHeight };
  }

  const sourceAspect = sourceWidth / sourceHeight;
  const targetAspect = targetWidth / targetHeight;

  let dWidth: number;
  let dHeight: number;

  if (sourceAspect > targetAspect) {
    // Source is wider than canvas: match height, crop left/right evenly
    dHeight = targetHeight;
    dWidth = targetHeight * sourceAspect;
  } else {
    // Source is taller/narrower than canvas: match width, crop top/bottom evenly
    dWidth = targetWidth;
    dHeight = targetWidth / sourceAspect;
  }

  return {
    dx: (targetWidth - dWidth) / 2,
    dy: (targetHeight - dHeight) / 2,
    dWidth,
    dHeight,
  };
}

/**
 * Returns the active bend/beat index [0 .. windows.length - 1] when progress falls inside
 * a reveal window, or `null` when inside a pure unobstructed open-river travel zone.
 */
export function computeActiveBend(
  progress: number,
  windows: readonly RevealWindow[] = RIVER_BEND_WINDOWS
): number | null {
  const p = clamp(progress, 0, 1);
  for (let i = 0; i < windows.length; i++) {
    const win = windows[i];
    if (p >= win.start && p <= win.end) {
      return i;
    }
  }
  return null;
}

/**
 * Returns the exact center progress of a bend/beat's active reveal window (for clicking a waypoint).
 */
export function computeBendCenterProgress(
  bendIndex: number,
  windows: readonly RevealWindow[] = RIVER_BEND_WINDOWS
): number {
  if (windows.length === 0) return 0;
  const safeIdx = clamp(Math.round(bendIndex), 0, windows.length - 1);
  const win = windows[safeIdx];
  return clamp((win.start + win.end) / 2, 0, 1);
}

export interface CanvasSpringStep {
  progress: number;
  velocity: number;
  settled: boolean;
}

export const CANVAS_SPRING_STIFFNESS = 42;
export const CANVAS_SPRING_DAMPING = 13.2;

/**
 * Silky low-tension velocity-spring integrator for sticky canvas frame scrubbing.
 * Tuned just above critical damping (stiffness=42, damping=13.2 -> ζ ≈ 1.02) so
 * frames glide with liquid-smooth 60fps inertia and zero reverse-frame flicker.
 */
export function stepCanvasSpringProgress(
  current: number,
  target: number,
  velocity: number,
  dtSeconds: number,
  stiffness = CANVAS_SPRING_STIFFNESS,
  damping = CANVAS_SPRING_DAMPING
): CanvasSpringStep {
  const safeTarget = clamp(target, 0, 1);
  const safeDt = clamp(dtSeconds, 0.001, 0.05);
  const subSteps = Math.max(1, Math.ceil(safeDt / 0.008));
  const subDt = safeDt / subSteps;

  let pos = clamp(current, 0, 1);
  let vel = Number.isFinite(velocity) ? velocity : 0;

  for (let i = 0; i < subSteps; i++) {
    const accel = -stiffness * (pos - safeTarget) - damping * vel;
    vel += accel * subDt;
    pos += vel * subDt;
  }

  pos = clamp(pos, 0, 1);

  if (Math.abs(safeTarget - pos) < 0.00025 && Math.abs(vel) < 0.003) {
    return { progress: safeTarget, velocity: 0, settled: true };
  }

  return { progress: pos, velocity: vel, settled: false };
}

export type CardPhase = 'upcoming' | 'active' | 'exited';

/**
 * Computes a discrete zone index (0 .. 2*windows.length) that only changes when
 * crossing a reveal window boundary—preventing 60Hz React state updates while
 * preserving exact directional enter/exit phase for every card.
 */
export function computeSectionZone(
  progress: number,
  windows: readonly RevealWindow[] = RIVER_BEND_WINDOWS
): number {
  const p = clamp(progress, 0, 1);
  for (let i = 0; i < windows.length; i++) {
    const win = windows[i];
    if (p < win.start) return i * 2;
    if (p <= win.end) return i * 2 + 1;
  }
  return windows.length * 2;
}

/**
 * Resolves a card's directional transition phase from the discrete section zone index.
 */
export function computeCardPhaseFromZone(index: number, zone: number): CardPhase {
  const activeZone = index * 2 + 1;
  if (zone === activeZone) return 'active';
  return zone > activeZone ? 'exited' : 'upcoming';
}

/**
 * Computes subtle cinema boundary dissolve opacity ONLY at the outermost 2% edge
 * (`0.00 -> 0.02` and `0.98 -> 1.00`) with a bright 0.65 floor, locking at exact `1.0`
 * everywhere between `0.02` and `0.98` so warm red/copper canyon and evergreen rivers
 * never dip into muddy dark brown on entry or exit.
 */
export function computeBoundaryDissolveOpacity(
  progress: number,
  edgeWidth = 0.02,
  edgeFloor = 0.65
): number {
  const p = clamp(progress, 0, 1);
  if (edgeWidth <= 0) return 1;

  const smoothstep = (t: number) => t * t * (3 - 2 * t);

  if (p < edgeWidth) {
    const t = clamp(p / edgeWidth, 0, 1);
    return edgeFloor + (1 - edgeFloor) * smoothstep(t);
  }
  if (p > 1 - edgeWidth) {
    const t = clamp((1 - p) / edgeWidth, 0, 1);
    return edgeFloor + (1 - edgeFloor) * smoothstep(t);
  }
  return 1;
}

