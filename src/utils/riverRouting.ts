export type RiverChoice = 'red' | 'blue';

/**
 * Returns the ordered river keys directly below the River Fork section.
 * Whichever river the visitor hovered/selected renders first so continuous
 * scrolling carries them directly into their chosen path.
 */
export function getOrderedRivers(selectedNextRiver: RiverChoice): readonly [RiverChoice, RiverChoice] {
  return selectedNextRiver === 'blue' ? ['blue', 'red'] : ['red', 'blue'];
}

/**
 * Guards hover/tap river selection so the DOM order below the fork only updates
 * while the fork section is actually visible on screen. Once the visitor scrolls
 * past the fork into a river, the order remains locked until they return.
 */
export function resolveNextRiverUpdate(
  current: RiverChoice,
  candidate: RiverChoice,
  isForkVisible: boolean
): RiverChoice {
  if (!isForkVisible) return current;
  return candidate;
}
