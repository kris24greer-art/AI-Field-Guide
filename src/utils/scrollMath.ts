/**
 * Pure scroll-scrubbed video and river-bend interpolation helpers.
 */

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
 * rectTop: element.getBoundingClientRect().top
 * trackHeight: element.offsetHeight
 * viewportHeight: window.innerHeight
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
 * Determines which discrete bend card [0 .. totalSteps - 1] is active for a given scroll progress.
 */
export function computeActiveStepIndex(progress: number, totalSteps: number): number {
  if (totalSteps <= 1) return 0;
  const clamped = clamp(progress, 0, 0.999999);
  return Math.min(totalSteps - 1, Math.floor(clamped * totalSteps));
}

/**
 * Returns the target scroll progress at the center of a given step index (for clicking a bend indicator).
 */
export function computeStepTargetProgress(stepIndex: number, totalSteps: number): number {
  if (totalSteps <= 1) return 0;
  const safeIndex = clamp(Math.round(stepIndex), 0, totalSteps - 1);
  // Position near the start-middle of each bend window so the card sits firmly active
  return clamp((safeIndex + 0.35) / totalSteps, 0, 0.98);
}
