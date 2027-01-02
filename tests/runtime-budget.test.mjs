import assert from 'node:assert/strict';
import test from 'node:test';

import { renderScale } from '../src/lib/render-scale.mjs';

test('integrated GPU budget', () => {
  assert.equal(renderScale(1920, 1080, 1.25, 2073600), 1);
  assert.equal(renderScale(3840, 2160, 1.25, 2073600), 0.5);
});
test('retains requested quality when affordable', () => {
  assert.equal(renderScale(640, 480, 1.25, 2073600), 1.25);
  assert.equal(renderScale(1920, 1080, 2, 4147200), Math.SQRT2);
});
test('rejects invalid dimensions or budget', () => {
  assert.throws(() => renderScale(0, 1080, 1, 2073600), RangeError);
  assert.throws(() => renderScale(1920, 1080, NaN, 2073600), RangeError);
});
