import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clamp,
  lerp,
  computeScrollProgress,
  computeFrameIndex,
  buildFrameUrl,
  buildProgressiveLoadPlan,
  findNearestLoadedFrameIndex,
  computeObjectCoverRect,
  computeActiveBend,
  computeBendCenterProgress,
  computeBoundaryDissolveOpacity,
  stepCanvasSpringProgress,
  computeSectionZone,
  computeCardPhaseFromZone,
  RIVER_BEND_WINDOWS,
  REALITY_BEAT_WINDOWS,
  DIAGNOSTIC_STOP_WINDOWS,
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

test('computeFrameIndex maps progress [0..1] to [0..frameCount-1]', () => {
  assert.equal(computeFrameIndex(0, 240), 0);
  assert.equal(computeFrameIndex(0.5, 240), 120);
  assert.equal(computeFrameIndex(1, 240), 239);
  assert.equal(computeFrameIndex(1.5, 240), 239);
  assert.equal(computeFrameIndex(-0.2, 240), 0);
});

test('buildFrameUrl pads 1-based WebP filenames from 0001.webp to 0240.webp with ?v=5 cache-buster', () => {
  assert.equal(buildFrameUrl('/media/frames/river-red', 0), '/media/frames/river-red/0001.webp?v=5');
  assert.equal(buildFrameUrl('/media/frames/river-red/', 4), '/media/frames/river-red/0005.webp?v=5');
  assert.equal(buildFrameUrl('/media/frames/river-blue', 239), '/media/frames/river-blue/0240.webp?v=5');
});

test('buildProgressiveLoadPlan covers all 240 frames on desktop and 120 even frames on mobile', () => {
  const desktop = buildProgressiveLoadPlan(240, 4, 1);
  assert.deepEqual(desktop.pass1, [0]);
  assert.equal(desktop.pass2[0], 4);
  assert.equal(desktop.pass2[1], 8);
  const desktopCombined = [...desktop.pass1, ...desktop.pass2, ...desktop.pass3];
  assert.equal(desktopCombined.length, 240);
  assert.equal(new Set(desktopCombined).size, 240);

  const mobile = buildProgressiveLoadPlan(240, 4, 2);
  assert.deepEqual(mobile.pass1, [0]);
  assert.equal(mobile.pass2[0], 4);
  const mobileCombined = [...mobile.pass1, ...mobile.pass2, ...mobile.pass3];
  assert.equal(mobileCombined.length, 120);
  assert.equal(new Set(mobileCombined).size, 120);
  assert.ok(mobileCombined.every((idx) => idx % 2 === 0));
});

test('findNearestLoadedFrameIndex returns exact match, closest loaded neighbor, or -1', () => {
  const loaded = new Set<number>([0, 6, 12]);
  const check = (idx: number) => loaded.has(idx);
  assert.equal(findNearestLoadedFrameIndex(6, check, 120), 6);
  assert.equal(findNearestLoadedFrameIndex(4, check, 120), 6);
  assert.equal(findNearestLoadedFrameIndex(2, check, 120), 0);
  assert.equal(findNearestLoadedFrameIndex(15, check, 120), 12);
  assert.equal(findNearestLoadedFrameIndex(10, () => false, 120), -1);
});

test('computeObjectCoverRect preserves aspect ratio and covers target canvas', () => {
  // 16:9 image into narrow mobile 9:16 canvas -> matches height, crops sides symmetrically
  const mobile = computeObjectCoverRect(1920, 1080, 375, 844);
  assert.equal(mobile.dHeight, 844);
  assert.ok(mobile.dWidth > 375);
  assert.ok(mobile.dx < 0);
  assert.equal(mobile.dy, 0);

  // 16:9 image into ultra-wide 21:9 canvas -> matches width, crops top/bottom symmetrically
  const wide = computeObjectCoverRect(1920, 1080, 2100, 900);
  assert.equal(wide.dWidth, 2100);
  assert.ok(wide.dHeight > 900);
  assert.equal(wide.dx, 0);
  assert.ok(wide.dy < 0);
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

test('computeActiveBend supports 5-stop diagnostic travel gaps and reveal windows', () => {
  assert.equal(DIAGNOSTIC_STOP_WINDOWS.length, 5);
  const travelGaps = [0.0, 0.03, 0.215, 0.405, 0.595, 0.785, 0.97, 1.0];
  for (const p of travelGaps) {
    assert.equal(
      computeActiveBend(p, DIAGNOSTIC_STOP_WINDOWS),
      null,
      `Expected open-lake gap at progress ${p}`
    );
  }
  assert.equal(computeActiveBend(0.12, DIAGNOSTIC_STOP_WINDOWS), 0);
  assert.equal(computeActiveBend(0.31, DIAGNOSTIC_STOP_WINDOWS), 1);
  assert.equal(computeActiveBend(0.50, DIAGNOSTIC_STOP_WINDOWS), 2);
  assert.equal(computeActiveBend(0.69, DIAGNOSTIC_STOP_WINDOWS), 3);
  assert.equal(computeActiveBend(0.88, DIAGNOSTIC_STOP_WINDOWS), 4);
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
  for (let i = 0; i < DIAGNOSTIC_STOP_WINDOWS.length; i++) {
    const center = computeBendCenterProgress(i, DIAGNOSTIC_STOP_WINDOWS);
    assert.equal(computeActiveBend(center, DIAGNOSTIC_STOP_WINDOWS), i);
  }
});

test('stepCanvasSpringProgress glides monotonically with inertia and zero reverse flicker', () => {
  let pos = 0;
  let vel = 0;
  let settled = false;

  for (let frame = 0; frame < 240; frame++) {
    const next = stepCanvasSpringProgress(pos, 0.5, vel, 1 / 60);
    assert.ok(next.progress >= pos - 1e-9, `expected monotone forward glide, regressed from ${pos} to ${next.progress}`);
    assert.ok(next.progress <= 0.5 + 1e-6, `expected zero reverse-flicker overshoot past 0.5, got ${next.progress}`);
    pos = next.progress;
    vel = next.velocity;
    if (next.settled) {
      settled = true;
      break;
    }
  }

  assert.equal(settled, true);
  assert.equal(pos, 0.5);
});

test('computeSectionZone and computeCardPhaseFromZone track upcoming, active, and exited card states', () => {
  const beforeAll = computeSectionZone(0.02, RIVER_BEND_WINDOWS);
  assert.equal(computeCardPhaseFromZone(0, beforeAll), 'upcoming');
  assert.equal(computeCardPhaseFromZone(1, beforeAll), 'upcoming');

  const onBend1 = computeSectionZone(0.15, RIVER_BEND_WINDOWS);
  assert.equal(computeCardPhaseFromZone(0, onBend1), 'active');
  assert.equal(computeCardPhaseFromZone(1, onBend1), 'upcoming');

  const gapAfterBend1 = computeSectionZone(0.27, RIVER_BEND_WINDOWS);
  assert.equal(computeCardPhaseFromZone(0, gapAfterBend1), 'exited');
  assert.equal(computeCardPhaseFromZone(1, gapAfterBend1), 'upcoming');

  const onBend2 = computeSectionZone(0.39, RIVER_BEND_WINDOWS);
  assert.equal(computeCardPhaseFromZone(0, onBend2), 'exited');
  assert.equal(computeCardPhaseFromZone(1, onBend2), 'active');
  assert.equal(computeCardPhaseFromZone(2, onBend2), 'upcoming');
});

test('computeBoundaryDissolveOpacity eases only in [0..0.02] and [0.98..1] with a bright 0.65 floor and stays exact 1.0 in between', () => {
  assert.equal(computeBoundaryDissolveOpacity(0), 0.65);
  assert.ok(computeBoundaryDissolveOpacity(0.01) > 0.65);
  assert.ok(computeBoundaryDissolveOpacity(0.01) < 1);
  assert.equal(computeBoundaryDissolveOpacity(0.02), 1);
  assert.equal(computeBoundaryDissolveOpacity(0.5), 1);
  assert.equal(computeBoundaryDissolveOpacity(0.98), 1);
  assert.ok(computeBoundaryDissolveOpacity(0.99) > 0.65);
  assert.ok(computeBoundaryDissolveOpacity(0.99) < 1);
  assert.equal(computeBoundaryDissolveOpacity(1), 0.65);
});
