import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clamp,
  lerp,
  computeScrollProgress,
  computeSafeVideoTime,
  computeActiveBend,
  computeBendCenterProgress,
  RIVER_BEND_WINDOWS,
  REALITY_BEAT_WINDOWS,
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

test('computeActiveBend returns null inside every pure-river travel gap', () => {
  const travelGaps = [0.0, 0.03, 0.069, 0.24, 0.27, 0.309, 0.48, 0.51, 0.549, 0.72, 0.75, 0.789, 0.95, 1.0];
  for (const p of travelGaps) {
    assert.equal(
      computeActiveBend(p, RIVER_BEND_WINDOWS),
      null,
      `Expected null (open river) at progress ${p}`
    );
  }
});

test('computeActiveBend returns the exact bend index inside every reveal window', () => {
  assert.equal(computeActiveBend(0.07, RIVER_BEND_WINDOWS), 0);
  assert.equal(computeActiveBend(0.15, RIVER_BEND_WINDOWS), 0);
  assert.equal(computeActiveBend(0.23, RIVER_BEND_WINDOWS), 0);

  assert.equal(computeActiveBend(0.31, RIVER_BEND_WINDOWS), 1);
  assert.equal(computeActiveBend(0.39, RIVER_BEND_WINDOWS), 1);
  assert.equal(computeActiveBend(0.47, RIVER_BEND_WINDOWS), 1);

  assert.equal(computeActiveBend(0.55, RIVER_BEND_WINDOWS), 2);
  assert.equal(computeActiveBend(0.63, RIVER_BEND_WINDOWS), 2);
  assert.equal(computeActiveBend(0.71, RIVER_BEND_WINDOWS), 2);

  assert.equal(computeActiveBend(0.79, RIVER_BEND_WINDOWS), 3);
  assert.equal(computeActiveBend(0.86, RIVER_BEND_WINDOWS), 3);
  assert.equal(computeActiveBend(0.94, RIVER_BEND_WINDOWS), 3);
});

test('computeActiveBend supports 2-beat reality check travel gaps and windows', () => {
  assert.equal(computeActiveBend(0.05, REALITY_BEAT_WINDOWS), null);
  assert.equal(computeActiveBend(0.28, REALITY_BEAT_WINDOWS), 0);
  assert.equal(computeActiveBend(0.50, REALITY_BEAT_WINDOWS), null);
  assert.equal(computeActiveBend(0.72, REALITY_BEAT_WINDOWS), 1);
  assert.equal(computeActiveBend(0.95, REALITY_BEAT_WINDOWS), null);
});

test('computeBendCenterProgress lands squarely inside the requested bend reveal window', () => {
  for (let i = 0; i < RIVER_BEND_WINDOWS.length; i++) {
    const center = computeBendCenterProgress(i, RIVER_BEND_WINDOWS);
    assert.equal(computeActiveBend(center, RIVER_BEND_WINDOWS), i);
  }
  for (let i = 0; i < REALITY_BEAT_WINDOWS.length; i++) {
    const center = computeBendCenterProgress(i, REALITY_BEAT_WINDOWS);
    assert.equal(computeActiveBend(center, REALITY_BEAT_WINDOWS), i);
  }
});
