import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildStickyTrackStops,
  findNearestMagneticStop,
  MagneticStop,
  shouldSuppressMagneticSnap,
  stepSpringScroll,
} from './magneticScroll';
import { DIAGNOSTIC_STOP_WINDOWS, RIVER_BEND_WINDOWS } from './scrollMath';

test('stepSpringScroll glides smoothly with subtle ~6-10px cushiony overshoot and settles cleanly', () => {
  const startY = 0;
  const targetY = 600;
  let pos = startY;
  let vel = 0;
  let maxPos = startY;
  let settled = false;

  for (let frame = 0; frame < 240; frame++) {
    const next = stepSpringScroll(pos, targetY, vel, 1 / 60, { direction: 1 });
    pos = next.position;
    vel = next.velocity;
    if (pos > maxPos) maxPos = pos;
    if (next.settled) {
      settled = true;
      break;
    }
  }

  assert.equal(settled, true, 'spring should settle cleanly within 4 seconds');
  assert.equal(pos, targetY, 'final position should lock onto exact target');
  const overshoot = maxPos - targetY;
  assert.ok(overshoot > 2 && overshoot <= 10, `expected gentle ~6-10px overshoot, got ${overshoot.toFixed(2)}px`);
});

test('stepSpringScroll bounds overshoot on long jumps so navbar leaps settle gently', () => {
  const startY = 0;
  const targetY = 6000;
  let pos = startY;
  let vel = 0;
  let maxPos = startY;
  let settled = false;

  for (let frame = 0; frame < 300; frame++) {
    const next = stepSpringScroll(pos, targetY, vel, 1 / 60, { direction: 1, maxOvershootPx: 9 });
    pos = next.position;
    vel = next.velocity;
    if (pos > maxPos) maxPos = pos;
    if (next.settled) {
      settled = true;
      break;
    }
  }

  assert.equal(settled, true);
  assert.equal(pos, targetY);
  assert.ok(maxPos - targetY <= 9.01, `overshoot should be bounded <= 9px, got ${maxPos - targetY}`);
});

test('buildStickyTrackStops maps all 4 river bends and 5 diagnostic stops in ascending Y order', () => {
  const riverStops = buildStickyTrackStops(
    {
      idPrefix: 'path-1-bend',
      kind: 'river-bend',
      trackTop: 2000,
      trackHeight: 5760, // 640vh at 900px
      windows: RIVER_BEND_WINDOWS,
    },
    900
  );

  assert.equal(riverStops.length, 4);
  for (let i = 1; i < riverStops.length; i++) {
    assert.ok(riverStops[i].y > riverStops[i - 1].y);
    assert.ok(riverStops[i].captureMinY! < riverStops[i].y);
    assert.ok(riverStops[i].captureMaxY! > riverStops[i].y);
  }

  const diagStops = buildStickyTrackStops(
    {
      idPrefix: 'diagnostic-stop',
      kind: 'diagnostic-stop',
      trackTop: 14000,
      trackHeight: 6300,
      windows: DIAGNOSTIC_STOP_WINDOWS,
    },
    900
  );
  assert.equal(diagStops.length, 5);
});

test('findNearestMagneticStop snaps inside capture zone, ignores deadzone (<8px) and open mid-gap zones', () => {
  const stops: MagneticStop[] = [
    { id: 'hero', kind: 'hero', y: 0 },
    { id: 'fork', kind: 'fork', y: 1200 },
    { id: 'bend-0', kind: 'river-bend', y: 2400, captureMinY: 2220, captureMaxY: 2580 },
    { id: 'bend-1', kind: 'river-bend', y: 3600, captureMinY: 3420, captureMaxY: 3780 },
  ];

  // Dead-center (<8px): should NOT nudge
  assert.equal(findNearestMagneticStop(1204, stops, 900), null);
  assert.equal(findNearestMagneticStop(2395, stops, 900), null);

  // Within soft ~34% capture zone of fork (gap=1200 -> 34% = 408px)
  assert.equal(findNearestMagneticStop(1420, stops, 900)?.id, 'fork');

  // Inside sticky reveal window of bend-0
  assert.equal(findNearestMagneticStop(2260, stops, 900)?.id, 'bend-0');

  // Right in the open-river travel gap halfway between bend-0 (2400) and bend-1 (3600) -> 3000px
  assert.equal(findNearestMagneticStop(3000, stops, 900), null);
});

test('shouldSuppressMagneticSnap enforces all safety guards', () => {
  const base = {
    prefersReducedMotion: false,
    isTouchActive: false,
    isEditableFocused: false,
    isDialogOpen: false,
    isProgrammaticScroll: false,
    currentY: 2200,
    footerTopY: 18000,
  };

  assert.equal(shouldSuppressMagneticSnap(base), false);
  assert.equal(shouldSuppressMagneticSnap({ ...base, prefersReducedMotion: true }), true);
  assert.equal(shouldSuppressMagneticSnap({ ...base, isTouchActive: true }), true);
  assert.equal(shouldSuppressMagneticSnap({ ...base, isEditableFocused: true }), true);
  assert.equal(shouldSuppressMagneticSnap({ ...base, isDialogOpen: true }), true);
  assert.equal(shouldSuppressMagneticSnap({ ...base, isProgrammaticScroll: true }), true);

  // Approaching footer top (allowed to snap to footer top)
  assert.equal(shouldSuppressMagneticSnap({ ...base, currentY: 17900 }), false);
  // Scrolled inside ConsultationFooter form area below its top stop (must allow free scrolling)
  assert.equal(shouldSuppressMagneticSnap({ ...base, currentY: 18040 }), true);
});
