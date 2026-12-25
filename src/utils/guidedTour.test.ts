import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeContinuousTourVelocity,
  computeTourCruiseSpeed,
  smoothstep01,
  TOUR_MIN_SPEED_PX_PER_SEC,
  TOUR_RAMP_IN_MS,
} from './guidedTour';
import { shouldSuppressMagneticSnap } from './magneticScroll';

test('smoothstep01 is smooth, symmetric, and bounded in [0..1]', () => {
  assert.equal(smoothstep01(-0.5), 0);
  assert.equal(smoothstep01(0), 0);
  assert.equal(smoothstep01(0.5), 0.5);
  assert.equal(smoothstep01(1), 1);
  assert.equal(smoothstep01(1.5), 1);
  assert.ok(smoothstep01(0.25) < 0.25);
  assert.ok(smoothstep01(0.75) > 0.75);
});

test('computeTourCruiseSpeed enforces a smooth minimum and scales with viewport height', () => {
  assert.equal(computeTourCruiseSpeed(500), TOUR_MIN_SPEED_PX_PER_SEC);
  assert.ok(computeTourCruiseSpeed(900) >= TOUR_MIN_SPEED_PX_PER_SEC);
  assert.ok(computeTourCruiseSpeed(1200) > computeTourCruiseSpeed(900));
});

test('computeContinuousTourVelocity ramps in smoothly, cruises steadily, and eases out at destination', () => {
  const cruise = 300;
  const startVel = computeContinuousTourVelocity(0, 5000, cruise);
  const midRampVel = computeContinuousTourVelocity(TOUR_RAMP_IN_MS / 2, 5000, cruise);
  const fullVel = computeContinuousTourVelocity(TOUR_RAMP_IN_MS + 200, 5000, cruise);
  const nearEndVel = computeContinuousTourVelocity(TOUR_RAMP_IN_MS + 200, 80, cruise);
  const arrivedVel = computeContinuousTourVelocity(TOUR_RAMP_IN_MS + 200, 0, cruise);

  assert.ok(startVel > 0 && startVel < midRampVel);
  assert.ok(midRampVel < fullVel);
  assert.equal(fullVel, cruise);
  assert.ok(nearEndVel > 0 && nearEndVel < fullVel);
  assert.equal(arrivedVel, 0);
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
