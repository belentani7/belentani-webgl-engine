import assert from 'node:assert/strict';
import test from 'node:test';

import { boundedDpr } from '../src/app/render-budget.mjs';

test('integrated GPU stays within full-HD physical pixels', () => {
  assert.equal(boundedDpr(3840, 2160, 2, true), 0.5);
  assert.equal(boundedDpr(1920, 1080, 2, true), 1);
});
test('retina display has a physical pixel ceiling', () => {
  const dpr = boundedDpr(1600, 1000, 3, false);
  assert.ok(1600 * 1000 * dpr * dpr <= 8294400.001);
  assert.equal(boundedDpr(400, 800, 2, true), 2);
});
test('invalid inputs rejected', () => {
  assert.throws(() => boundedDpr(0, 800, 2, true), RangeError);
  assert.throws(() => boundedDpr(400, 800, Infinity, false), RangeError);
});
