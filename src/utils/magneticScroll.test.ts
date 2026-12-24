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
  MAX_AUTO_SNAP_DISTANCE_PX,
  MagneticStop,
  shouldSuppressMagneticSnap,
  stepSpringScroll,
} from './magneticScroll';
import { DIAGNOSTIC_STOP_WINDOWS, RIVER_BEND_WINDOWS } from './scrollMath';

test('micro-bubble constants enforce 220px max auto-snap, 300ms idle, and silky 56/14/4px spring', () => {
  assert.equal(MAX_AUTO_SNAP_DISTANCE_PX, 220);
  assert.equal(MAGNETIC_IDLE_DELAY_MS, 300);
  assert.equal(DEFAULT_SPRING_STIFFNESS, 56);
  assert.equal(DEFAULT_SPRING_DAMPING, 14);
  assert.equal(DEFAULT_MAX_OVERSHOOT_PX, 4);
  assert.equal(MAGNETIC_CAPTURE_GAP_RATIO, 0.22);
  assert.equal(DIRECTIONAL_COMMIT_THRESHOLD_PX, 85);
});

test('stepSpringScroll glides smoothly with subtle <= 4px bubble cushion and settles cleanly', () => {
  const startY = 0;
  const targetY = 600;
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

  assert.equal(settled, true, 'spring should settle cleanly within 6 seconds');
  assert.equal(pos, targetY, 'final position should lock onto exact target');
  const overshoot = maxPos - targetY;
  assert.ok(overshoot >= 0 && overshoot <= 4.01, `expected gentle <= 4px cushion, got ${overshoot.toFixed(2)}px`);
});

test('stepSpringScroll bounds overshoot <= 4px on long navbar leaps', () => {
  const startY = 0;
  const targetY = 6000;
  let pos = startY;
  let vel = 0;
  let maxPos = startY;
  let settled = false;

  for (let frame = 0; frame < 420; frame++) {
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
  assert.ok(maxPos - targetY <= 4.01, `overshoot should be bounded <= 4px, got ${maxPos - targetY}`);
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

test('findNearestMagneticStop caps automatic settle at 220px (zero big jumps) and respects deadzone', () => {
  const stops: MagneticStop[] = [
    { id: 'hero', kind: 'hero', y: 0 },
    { id: 'fork', kind: 'fork', y: 1200 },
    { id: 'bend-0', kind: 'river-bend', y: 2400, captureMinY: 2050, captureMaxY: 2750 },
    { id: 'bend-1', kind: 'river-bend', y: 3600, captureMinY: 3250, captureMaxY: 3950 },
  ];

  // Dead-center (<8px): should NOT nudge
  assert.equal(findNearestMagneticStop(1204, stops, 900), null);
  assert.equal(findNearestMagneticStop(2395, stops, 900), null);

  // Within gentle 8px..220px bubble of fork (gap=1200 -> 22% = 264px, capped at 220px)
  assert.equal(findNearestMagneticStop(1410, stops, 900)?.id, 'fork');
  // Further than 220px away (230px > 220px): MUST return null (no big jump)
  assert.equal(findNearestMagneticStop(1430, stops, 900), null);

  // Inside sticky reveal window of bend-0 AND <= 220px from center (140px away): settles softly
  assert.equal(findNearestMagneticStop(2260, stops, 900)?.id, 'bend-0');
  // Inside sticky reveal window of bend-0 BUT > 220px from center (260px away): MUST return null
  assert.equal(findNearestMagneticStop(2140, stops, 900), null);

  // Open-river travel gap halfway between bend-0 (2400) and bend-1 (3600) -> 3000px stays completely free
  assert.equal(findNearestMagneticStop(3000, stops, 900), null);
});

test('findNearestMagneticStop never catapults across bends or pulls backward on >= 85px scrolls', () => {
  const stops: MagneticStop[] = [
    { id: 'hero', kind: 'hero', y: 0 },
    { id: 'fork', kind: 'fork', y: 1200 },
    { id: 'bend-0', kind: 'river-bend', y: 2400, captureMinY: 2050, captureMaxY: 2750 },
    { id: 'bend-1', kind: 'river-bend', y: 3600, captureMinY: 3250, captureMaxY: 3950 },
  ];

  // 1. Committed downward scroll >= 85px away from bend-0 (2400 -> 2520):
  //    bend-1 is 1080px away (> 220px), and bend-0 is behind -> MUST return null (no backward yank, no 1080px jump!)
  assert.equal(findNearestMagneticStop(2520, stops, 900, 1, 120), null);

  // 2. Committed downward scroll pausing right next to bend-1's sweet spot (3440 -> 160px ahead <= 220px):
  //    Softly cushions forward into bend-1!
  assert.equal(findNearestMagneticStop(3440, stops, 900, 1, 300)?.id, 'bend-1');

  // 3. Committed downward scroll paused 250px before bend-1 (3350 -> 250px > 220px): returns null (no big jump)
  assert.equal(findNearestMagneticStop(3350, stops, 900, 1, 300), null);

  // 4. Committed upward scroll >= 85px away from bend-1 (3600 -> 3460):
  //    bend-0 is 1060px above (> 220px), and bend-1 is below -> MUST return null (never pulls downward, never catapults!)
  assert.equal(findNearestMagneticStop(3460, stops, 900, -1, -140), null);

  // 5. Committed upward scroll pausing right next to bend-0's sweet spot (2550 -> 150px above <= 220px):
  //    Softly cushions upward into bend-0!
  assert.equal(findNearestMagneticStop(2550, stops, 900, -1, -300)?.id, 'bend-0');

  // 6. Tiny micro-drift (< 85px) inside bend-0's micro-bubble (2400 -> 2448, delta = +48px):
  //    Gently re-centers onto bend-0.
  assert.equal(findNearestMagneticStop(2448, stops, 900, 1, 48)?.id, 'bend-0');
  assert.equal(findNearestMagneticStop(3555, stops, 900, -1, -45)?.id, 'bend-1');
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
