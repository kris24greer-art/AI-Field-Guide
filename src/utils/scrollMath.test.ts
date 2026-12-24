import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clamp,
  lerp,
  computeScrollProgress,
  computeSafeVideoTime,
  computeActiveStepIndex,
  computeStepTargetProgress,
} from './scrollMath';

test('clamp keeps values within bounds and handles NaN', () => {
  assert.equal(clamp(-0.5, 0, 1), 0);
  assert.equal(clamp(1.75, 0, 1), 1);
  assert.equal(clamp(0.42, 0, 1), 0.42);
  assert.equal(clamp(Number.NaN, 0, 1), 0);
});

test('lerp moves smoothly toward target', () => {
  assert.equal(lerp(0, 10, 0.25), 2.5);
  assert.equal(lerp(4, 4, 0.5), 4);
});

test('computeScrollProgress maps sticky track geometry cleanly', () => {
  // Track height 4000px, viewport 1000px -> scrollable distance 3000px
  assert.equal(computeScrollProgress(200, 4000, 1000), 0);
  assert.equal(computeScrollProgress(0, 4000, 1000), 0);
  assert.equal(computeScrollProgress(-1500, 4000, 1000), 0.5);
  assert.equal(computeScrollProgress(-3000, 4000, 1000), 1);
  assert.equal(computeScrollProgress(-4500, 4000, 1000), 1);
});

test('computeSafeVideoTime guards invalid durations and respects end padding', () => {
  assert.equal(computeSafeVideoTime(0.5, 0), 0);
  assert.equal(computeSafeVideoTime(0.5, Number.NaN), 0);
  assert.ok(Math.abs(computeSafeVideoTime(1, 10, 0.05) - 9.95) < 1e-9);
  assert.ok(Math.abs(computeSafeVideoTime(0.5, 10, 0.05) - 4.975) < 1e-9);
});

test('computeActiveStepIndex divides 4 bends evenly across [0, 1]', () => {
  assert.equal(computeActiveStepIndex(0, 4), 0);
  assert.equal(computeActiveStepIndex(0.24, 4), 0);
  assert.equal(computeActiveStepIndex(0.25, 4), 1);
  assert.equal(computeActiveStepIndex(0.55, 4), 2);
  assert.equal(computeActiveStepIndex(0.76, 4), 3);
  assert.equal(computeActiveStepIndex(1, 4), 3);
});

test('computeStepTargetProgress lands squarely inside the requested bend', () => {
  for (let i = 0; i < 4; i++) {
    const progress = computeStepTargetProgress(i, 4);
    assert.equal(computeActiveStepIndex(progress, 4), i);
  }
});
