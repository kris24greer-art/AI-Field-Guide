import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeTourTransitionDurationMs,
  DEFAULT_DWELL_MS,
  easeInOutCubic,
  findClosestTourStopIndex,
  findNextTourStopIndex,
  GuidedTourStop,
  MAX_TRANSITION_MS,
  MIN_TRANSITION_MS,
  resolveTourStartIndex,
} from './guidedTour';
import { shouldSuppressMagneticSnap } from './magneticScroll';

const SAMPLE_STOPS: GuidedTourStop[] = [
  { id: 'hero', label: 'Welcome', y: 0, dwellMs: 3500 },
  { id: 'reality-0', label: 'Reality Check · 01', y: 1200, dwellMs: DEFAULT_DWELL_MS },
  { id: 'reality-1', label: 'Reality Check · 02', y: 2600, dwellMs: DEFAULT_DWELL_MS },
  { id: 'fork', label: 'Choose Your River', y: 4200, dwellMs: DEFAULT_DWELL_MS },
  { id: 'consult', label: 'Book 15-Min Call', y: 9000, dwellMs: 0 },
];

test('easeInOutCubic is smooth, symmetric, and bounded in [0..1]', () => {
  assert.equal(easeInOutCubic(-0.2), 0);
  assert.equal(easeInOutCubic(0), 0);
  assert.equal(easeInOutCubic(0.5), 0.5);
  assert.equal(easeInOutCubic(1), 1);
  assert.equal(easeInOutCubic(1.4), 1);
  assert.ok(easeInOutCubic(0.25) < 0.25);
  assert.ok(easeInOutCubic(0.75) > 0.75);
});

test('computeTourTransitionDurationMs scales smoothly and clamps within min/max bounds', () => {
  assert.equal(computeTourTransitionDurationMs(0), 0);
  assert.equal(computeTourTransitionDurationMs(100), MIN_TRANSITION_MS);
  assert.equal(computeTourTransitionDurationMs(960), 2000);
  assert.equal(computeTourTransitionDurationMs(8000), MAX_TRANSITION_MS);
});

test('findNextTourStopIndex advances smoothly to the next stop ahead of currentY', () => {
  assert.equal(findNextTourStopIndex(0, SAMPLE_STOPS), 1);
  assert.equal(findNextTourStopIndex(1210, SAMPLE_STOPS), 2);
  assert.equal(findNextTourStopIndex(3000, SAMPLE_STOPS), 3);
  assert.equal(findNextTourStopIndex(9100, SAMPLE_STOPS), 4);
});

test('resolveTourStartIndex restarts from stop 0 when launched near the bottom', () => {
  assert.equal(resolveTourStartIndex(0, SAMPLE_STOPS), 1);
  assert.equal(resolveTourStartIndex(3000, SAMPLE_STOPS), 3);
  assert.equal(resolveTourStartIndex(8936, SAMPLE_STOPS), 0);
  assert.equal(resolveTourStartIndex(9200, SAMPLE_STOPS), 0);
  assert.equal(resolveTourStartIndex(0, []), 0);
});

test('findClosestTourStopIndex returns the nearest stop for HUD sync', () => {
  assert.equal(findClosestTourStopIndex(100, SAMPLE_STOPS), 0);
  assert.equal(findClosestTourStopIndex(1100, SAMPLE_STOPS), 1);
  assert.equal(findClosestTourStopIndex(4100, SAMPLE_STOPS), 3);
  assert.equal(findClosestTourStopIndex(8800, SAMPLE_STOPS), 4);
});

test('shouldSuppressMagneticSnap suppresses magnetic auto-snap while Guided Tour is active', () => {
  assert.equal(
    shouldSuppressMagneticSnap({
      prefersReducedMotion: false,
      isTouchActive: false,
      isEditableFocused: false,
      isDialogOpen: false,
      isProgrammaticScroll: false,
      isGuidedTourActive: true,
      currentY: 1200,
      footerTopY: 9000,
    }),
    true
  );
});
