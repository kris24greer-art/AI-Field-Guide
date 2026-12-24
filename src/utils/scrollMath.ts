/**
 * Pure scroll-scrubbed video and river-bend interpolation helpers.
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
 * Maps progress [0, 1] safely into [0, duration - epsilon] so browsers never seek past EOF.
 */
export function computeSafeVideoTime(
  progress: number,
  duration: number,
  endPadding = 0.05
): number {
  if (!Number.isFinite(duration) || duration <= 0) {
    return 0;
  }
  const maxTime = Math.max(0, duration - endPadding);
  return clamp(progress, 0, 1) * maxTime;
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
