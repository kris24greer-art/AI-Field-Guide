import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clamp,
  lerp,
  computeScrollProgress,
  computeFrameIndex,
  computeSubFrameBlend,
  buildFrameUrl,
  buildProgressiveLoadPlan,
  findNearestLoadedFrameIndex,
  computeObjectCoverRect,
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

test('computeFrameIndex maps progress [0..1] to [0..frameCount-1]', () => {
  assert.equal(computeFrameIndex(0, 240), 0);
  assert.equal(computeFrameIndex(0.5, 240), 120);
  assert.equal(computeFrameIndex(1, 240), 239);
  assert.equal(computeFrameIndex(1.5, 240), 239);
  assert.equal(computeFrameIndex(-0.2, 240), 0);
});

test('computeSubFrameBlend calculates continuous floatFrame, baseIdx, nextIdx, and blend', () => {
  const start = computeSubFrameBlend(0, 240);
  assert.deepEqual(start, { floatFrame: 0, baseIdx: 0, nextIdx: 1, blend: 0 });

  const mid = computeSubFrameBlend(0.5, 240);
  assert.equal(mid.floatFrame, 119.5);
  assert.equal(mid.baseIdx, 119);
  assert.equal(mid.nextIdx, 120);
  assert.equal(mid.blend, 0.5);

  const end = computeSubFrameBlend(1, 240);
  assert.deepEqual(end, { floatFrame: 239, baseIdx: 239, nextIdx: 239, blend: 0 });

  const clamped = computeSubFrameBlend(1.4, 240);
  assert.deepEqual(clamped, { floatFrame: 239, baseIdx: 239, nextIdx: 239, blend: 0 });
});

test('buildFrameUrl pads 1-based WebP filenames from 0001.webp to 0240.webp', () => {
  assert.equal(buildFrameUrl('/media/frames/river-red', 0), '/media/frames/river-red/0001.webp');
  assert.equal(buildFrameUrl('/media/frames/river-red/', 6), '/media/frames/river-red/0007.webp');
  assert.equal(buildFrameUrl('/media/frames/river-blue', 239), '/media/frames/river-blue/0240.webp');
});

test('buildProgressiveLoadPlan covers all 240 frames across pass 1, stride-6 pass 2, and pass 3', () => {
  const plan = buildProgressiveLoadPlan(240, 6);
  assert.deepEqual(plan.pass1, [0]);
  assert.equal(plan.pass2[0], 6); // frame 7 (0007.webp)
  assert.equal(plan.pass2[1], 12); // frame 13 (0013.webp)
  const combined = [...plan.pass1, ...plan.pass2, ...plan.pass3];
  assert.equal(combined.length, 240);
  assert.equal(new Set(combined).size, 240);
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
