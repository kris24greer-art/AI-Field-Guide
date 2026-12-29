import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DESKTOP_PROFILE,
  PHONE_PROFILE,
  DATA_SAVER_PROFILE,
  listSlots,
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
  const anchors = [0, 8, 16, 24, 32, 40, 48, 56, 64, 72, 80, 88, 96, 99];
  assert.deepEqual(order.slice(0, anchors.length), anchors);
  assert.equal(order[anchors.length], 50);
  assert.equal(order.length, 100);
});

test('pickFrameProfile respects data saver before screen size', () => {
  assert.equal(pickFrameProfile(1440, true), DATA_SAVER_PROFILE);
  assert.equal(pickFrameProfile(412, false), PHONE_PROFILE);
  assert.equal(pickFrameProfile(1440, false), DESKTOP_PROFILE);
  // The lake scene is short enough to play in full on a phone
  assert.equal(pickFrameProfile(412, false, 145), DESKTOP_PROFILE);
});

test('distinct frame lists are increasing and within the 240-frame sequence', () => {
  for (const frames of Object.values(DISTINCT_FRAMES)) {
    frames.forEach((frame, i) => assert.ok(frame < 240 && (i === 0 || frame > frames[i - 1])));
  }
});
