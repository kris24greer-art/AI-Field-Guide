import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildStickyTrackStops,
  DEFAULT_MAX_OVERSHOOT_PX,
  DEFAULT_SPRING_DAMPING,
  DEFAULT_SPRING_STIFFNESS,
  DIRECTIONAL_COMMIT_THRESHOLD_PX,
  findNearestMagneticStop,
  MAGNETIC_CAPTURE_GAP_RATIO,
  MAGNETIC_IDLE_DELAY_MS,
  MagneticStop,
  shouldSuppressMagneticSnap,
  stepSpringScroll,
} from './magneticScroll';
import { DIAGNOSTIC_STOP_WINDOWS, RIVER_BEND_WINDOWS } from './scrollMath';

test('gentle bubble constants match relaxed low-tension physics', () => {
  assert.equal(MAGNETIC_IDLE_DELAY_MS, 260);
  assert.equal(DEFAULT_SPRING_STIFFNESS, 68);
  assert.equal(DEFAULT_SPRING_DAMPING, 14.5);
  assert.equal(DEFAULT_MAX_OVERSHOOT_PX, 5);
  assert.equal(MAGNETIC_CAPTURE_GAP_RATIO, 0.22);
  assert.equal(DIRECTIONAL_COMMIT_THRESHOLD_PX, 85);
});

test('stepSpringScroll glides smoothly with airy <= 5px bubble cushion and settles cleanly', () => {
  const startY = 0;
  const targetY = 600;
  let pos = startY;
  let vel = 0;
  let maxPos = startY;
  let settled = false;

  for (let frame = 0; frame < 300; frame++) {
    const next = stepSpringScroll(pos, targetY, vel, 1 / 60, { direction: 1 });
    pos = next.position;
    vel = next.velocity;
    if (pos > maxPos) maxPos = pos;
    if (next.settled) {
      settled = true;
      break;
    }
  }

  assert.equal(settled, true, 'spring should settle cleanly within 5 seconds');
  assert.equal(pos, targetY, 'final position should lock onto exact target');
  const overshoot = maxPos - targetY;
  assert.ok(overshoot > 0.5 && overshoot <= 5.01, `expected gentle <= 5px bubble overshoot, got ${overshoot.toFixed(2)}px`);
});

test('stepSpringScroll bounds overshoot <= 5px on long navbar leaps', () => {
  const startY = 0;
  const targetY = 6000;
  let pos = startY;
  let vel = 0;
  let maxPos = startY;
  let settled = false;

  for (let frame = 0; frame < 360; frame++) {
    const next = stepSpringScroll(pos, targetY, vel, 1 / 60, { direction: 1 });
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
  assert.ok(maxPos - targetY <= 5.01, `overshoot should be bounded <= 5px, got ${maxPos - targetY}`);
});

test('buildStickyTrackStops maps exact reveal window bounds without extra softMargin expansion', () => {
  const trackTop = 2000;
  const trackHeight = 5760; // 640vh at 900px -> scrollable = 4860
  const viewportHeight = 900;
  const scrollable = trackHeight - viewportHeight;

  const riverStops = buildStickyTrackStops(
    {
      idPrefix: 'path-1-bend',
      kind: 'river-bend',
      trackTop,
      trackHeight,
      windows: RIVER_BEND_WINDOWS,
    },
    viewportHeight
  );

  assert.equal(riverStops.length, 4);
  for (let i = 0; i < riverStops.length; i++) {
    const win = RIVER_BEND_WINDOWS[i];
    assert.equal(riverStops[i].captureMinY, Math.round(trackTop + win.start * scrollable));
    assert.equal(riverStops[i].captureMaxY, Math.round(trackTop + win.end * scrollable));
    if (i > 0) {
      assert.ok(riverStops[i].y > riverStops[i - 1].y);
    }
  }

  const diagStops = buildStickyTrackStops(
    {
      idPrefix: 'diagnostic-stop',
      kind: 'diagnostic-stop',
      trackTop: 14000,
      trackHeight: 6300,
      windows: DIAGNOSTIC_STOP_WINDOWS,
    },
    viewportHeight
  );
  assert.equal(diagStops.length, 5);
});

test('findNearestMagneticStop uses tighter 22% capture zone, ignores deadzone (<8px) and open mid-gap zones', () => {
  const stops: MagneticStop[] = [
    { id: 'hero', kind: 'hero', y: 0 },
    { id: 'fork', kind: 'fork', y: 1200 },
    { id: 'bend-0', kind: 'river-bend', y: 2400, captureMinY: 2220, captureMaxY: 2580 },
    { id: 'bend-1', kind: 'river-bend', y: 3600, captureMinY: 3420, captureMaxY: 3780 },
  ];

  // Dead-center (<8px): should NOT nudge
  assert.equal(findNearestMagneticStop(1204, stops, 900), null);
  assert.equal(findNearestMagneticStop(2395, stops, 900), null);

  // Within tighter 22% capture zone of fork (gap=1200 -> 22% = 264px)
  assert.equal(findNearestMagneticStop(1420, stops, 900)?.id, 'fork');
  // Outside tighter 22% capture zone (320px > 264px): stays completely free
  assert.equal(findNearestMagneticStop(1520, stops, 900), null);

  // Inside exact sticky reveal window of bend-0
  assert.equal(findNearestMagneticStop(2260, stops, 900)?.id, 'bend-0');

  // Open-river travel gap halfway between bend-0 (2400) and bend-1 (3600) -> 3000px stays free
  assert.equal(findNearestMagneticStop(3000, stops, 900), null);
});

test('findNearestMagneticStop NEVER pulls backward on >= 85px directional flicks and glides forward/backward cleanly', () => {
  const stops: MagneticStop[] = [
    { id: 'hero', kind: 'hero', y: 0 },
    { id: 'fork', kind: 'fork', y: 1200 },
    { id: 'bend-0', kind: 'river-bend', y: 2400, captureMinY: 2220, captureMaxY: 2580 },
    { id: 'bend-1', kind: 'river-bend', y: 3600, captureMinY: 3420, captureMaxY: 3780 },
  ];

  // 1. Downward flick >= 85px away from bend-0 (2400 -> 2510, still inside bend-0 window!):
  //    MUST NEVER yank backward to bend-0; instead softly glides forward to bend-1.
  const downFlick = findNearestMagneticStop(2510, stops, 900, 1, 110);
  assert.equal(downFlick?.id, 'bend-1');
  assert.ok((downFlick?.y ?? 0) > 2510, 'downward flick must never pull backward');

  // 2. Exact 85px threshold downward from fork (1200 -> 1285): glides forward to bend-0, never back to fork.
  const exactThresholdDown = findNearestMagneticStop(1285, stops, 900, 1, 85);
  assert.equal(exactThresholdDown?.id, 'bend-0');

  // 3. Upward flick >= 85px away from bend-1 (3600 -> 3480, still inside bend-1 window!):
  //    MUST NEVER pull downward back to bend-1; instead glides upward to bend-0.
  const upFlick = findNearestMagneticStop(3480, stops, 900, -1, -120);
  assert.equal(upFlick?.id, 'bend-0');
  assert.ok((upFlick?.y ?? Infinity) < 3480, 'upward flick must never pull downward');

  // 4. Tiny micro-drift (< 85px) inside bend-0 bubble (2400 -> 2448, delta = +48px):
  //    Gently re-centers back onto bend-0.
  const microDriftDown = findNearestMagneticStop(2448, stops, 900, 1, 48);
  assert.equal(microDriftDown?.id, 'bend-0');

  const microDriftUp = findNearestMagneticStop(3555, stops, 900, -1, -45);
  assert.equal(microDriftUp?.id, 'bend-1');

  // 5. Scrolling down past the last stop (>= 85px): no stop ahead -> returns null (never pulls back).
  assert.equal(findNearestMagneticStop(3720, stops, 900, 1, 120), null);

  // 6. Scrolling up past the first stop (>= 85px) or huge open gap (> forward travel zone): returns null.
  const wideStops: MagneticStop[] = [
    { id: 'top', kind: 'hero', y: 0 },
    { id: 'far', kind: 'fork', y: 4000 },
  ];
  assert.equal(findNearestMagneticStop(220, wideStops, 900, 1, 220), null);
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

  // Approaching footer top (allowed to settle to footer top)
  assert.equal(shouldSuppressMagneticSnap({ ...base, currentY: 17900 }), false);
  // Scrolled inside ConsultationFooter form area below its top stop (must allow free scrolling)
  assert.equal(shouldSuppressMagneticSnap({ ...base, currentY: 18040 }), true);
});
