import test from 'node:test';
import assert from 'node:assert/strict';
import { getOrderedRivers, resolveNextRiverUpdate } from './riverRouting';

test('getOrderedRivers places red first by default and blue first when blue is selected', () => {
  assert.deepEqual(getOrderedRivers('red'), ['red', 'blue']);
  assert.deepEqual(getOrderedRivers('blue'), ['blue', 'red']);
});

test('resolveNextRiverUpdate updates only while the River Fork section is visible on screen', () => {
  assert.equal(resolveNextRiverUpdate('red', 'blue', true), 'blue');
  assert.equal(resolveNextRiverUpdate('blue', 'red', true), 'red');
  // Once scrolled past the fork (not visible), order remains locked
  assert.equal(resolveNextRiverUpdate('blue', 'red', false), 'blue');
  assert.equal(resolveNextRiverUpdate('red', 'blue', false), 'red');
});
