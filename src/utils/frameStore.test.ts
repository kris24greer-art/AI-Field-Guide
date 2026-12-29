import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DESKTOP_PROFILE,
  PHONE_PROFILE,
  DATA_SAVER_PROFILE,
  listSlots,
  listWantedSlots,
  pickFrameProfile,
  pickNextSlot,
} from './frameStore';
import { DISTINCT_FRAMES } from '../data/distinctFrames';

test('listSlots always includes the final frame so a scene can finish', () => {
  assert.equal(listSlots(240, 1).length, 240);
  const phone = listSlots(240, 2);
  assert.equal(phone[0], 0);
  assert.equal(phone[phone.length - 1], 239);
  assert.equal(new Set(phone).size, phone.length);
});

test('pickNextSlot downloads anchors first, then the frame closest to the reader', () => {
  const slots = listSlots(100, 1);
  const done = new Set<number>();
  const order: number[] = [];
  for (let next = pickNextSlot(slots, (s) => done.has(s), 50, DESKTOP_PROFILE); next !== null; ) {
    done.add(next);
    order.push(next);
    next = pickNextSlot(slots, (s) => done.has(s), 50, DESKTOP_PROFILE);
  }
  assert.deepEqual(order.slice(0, 8), [0, 16, 32, 48, 64, 80, 96, 99]);
  assert.equal(order[8], 50);
  assert.equal(order.length, 100);
});

test('decoded frames stay bounded on phones and desktops', () => {
  for (const profile of [DESKTOP_PROFILE, PHONE_PROFILE, DATA_SAVER_PROFILE]) {
    const wanted = listWantedSlots(listSlots(240, profile.stride), 120, profile);
    assert.ok(wanted.length <= 40, `${wanted.length} frames`);
    assert.equal(wanted[0], 120);
  }
});

test('pickFrameProfile respects data saver before screen size', () => {
  assert.equal(pickFrameProfile(1440, true), DATA_SAVER_PROFILE);
  assert.equal(pickFrameProfile(412, false), PHONE_PROFILE);
  assert.equal(pickFrameProfile(1440, false), DESKTOP_PROFILE);
});

test('distinct frame lists are increasing and within the 240-frame sequence', () => {
  for (const frames of Object.values(DISTINCT_FRAMES)) {
    frames.forEach((frame, i) => assert.ok(frame < 240 && (i === 0 || frame > frames[i - 1])));
  }
});
