import assert from 'node:assert/strict';
import test from 'node:test';

import { boundedDpr, classifyGPU } from '../src/app/render-budget.mjs';

test('integrated GPU stays within full-HD physical pixels', () => {
  assert.equal(boundedDpr(3840, 2160, 2, true), 0.5);
  assert.equal(boundedDpr(1920, 1080, 2, true), 1);
});
test('retina display has a physical pixel ceiling', () => {
  const dpr = boundedDpr(1600, 1000, 3, false);
  assert.ok(1600 * 1000 * dpr * dpr <= 8_294_400.001);
  assert.equal(boundedDpr(400, 800, 2, true), 2);
});
test('invalid inputs rejected', () => {
  assert.throws(() => boundedDpr(0, 800, 2, true), RangeError);
  assert.throws(() => boundedDpr(400, 800, Infinity, false), RangeError);
});

function probe(renderer, fail = false) {
  let releases = 0;
  return {
    gl: {
      RENDERER: 1,
      getExtension(name) {
        if (name === 'WEBGL_lose_context') return { loseContext: () => { releases += 1; } };
        return undefined;
      },
      getParameter() {
        if (fail) throw new Error('Renderer identity unavailable');
        return renderer;
      }
    },
    releases: () => releases
  };
}

test('unknown and masked GPUs use a conservative profile', () => {
  for (const name of ['', 'WebKit WebGL', 'Intel UHD Graphics 620', 'SwiftShader', 'llvmpipe']) {
    const context = probe(name);
    const profile = classifyGPU(context.gl);
    assert.equal(profile.integrated, true);
    assert.equal(profile.enablePostProcessing, false);
    assert.equal(profile.maxDPR, 1.25);
    assert.equal(context.releases(), 1);
  }
  assert.equal(classifyGPU(undefined).integrated, true);
});
test('recognized discrete GPU retains high-quality rendering', () => {
  const context = probe('NVIDIA GeForce RTX 4070');
  const profile = classifyGPU(context.gl);
  assert.equal(profile.integrated, false);
  assert.equal(profile.enableVolumetric, true);
  assert.equal(profile.enablePostProcessing, true);
  assert.equal(context.releases(), 1);
});
test('probe errors still release the disposable context', () => {
  const context = probe('', true);
  assert.equal(classifyGPU(context.gl).integrated, true);
  assert.equal(context.releases(), 1);
});
