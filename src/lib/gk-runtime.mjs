/** Dependency-free graphics and spatial-audio utilities; audio starts only on user action. */
/** @param {number} width @param {number} height @param {number} [bpp] @param {boolean} [mipmaps] */
export function textureBytes(width, height, bpp = 4, mipmaps = false) {
  if (![width, height, bpp].every((x) => Number.isSafeInteger(x) && x > 0))
    throw new RangeError('Invalid texture');
  let total = 0;
  for (;;) {
    total += width * height * bpp;
    if (!Number.isSafeInteger(total)) throw new RangeError('Overflow');
    if (!mipmaps || (width === 1 && height === 1)) return total;
    width = Math.max(1, Math.floor(width / 2));
    height = Math.max(1, Math.floor(height / 2));
  }
}
/** @param {{width:number,height:number,dpr?:number,maxPixels?:number}} options */
export function renderBudget({ width, height, dpr = 1, maxPixels = 2073600 }) {
  if (![width, height, dpr, maxPixels].every((x) => Number.isFinite(x) && x > 0))
    throw new RangeError('Invalid budget');
  return Math.min(dpr, Math.sqrt(maxPixels / (width * height)));
}
/** @param {typeof globalThis} [env] */
export function browserCapabilities(env = globalThis) {
  return {
    webgpu: Boolean(env.navigator && 'gpu' in env.navigator),
    webgl2: typeof env.WebGL2RenderingContext !== 'undefined',
    webAudio: Boolean(env.AudioContext || 'webkitAudioContext' in env),
    audioWorklet: typeof env.AudioWorkletNode !== 'undefined',
    reducedMotion: Boolean(env.matchMedia?.('(prefers-reduced-motion: reduce)').matches),
    offline: Boolean(env.navigator?.serviceWorker)
  };
}
/** @param {AudioContext} context @param {{maxDistance?:number,gain?:number}} [options] */
export function createSpatialAudio(context, { maxDistance = 100, gain = 1 } = {}) {
  if (!Number.isFinite(maxDistance) || maxDistance < 1 || !Number.isFinite(gain) || gain < 0)
    throw new RangeError('Invalid audio parameters');
  const input = context.createGain(),
    panner = context.createPanner(),
    output = context.createGain();
  panner.panningModel = 'HRTF';
  panner.distanceModel = 'inverse';
  panner.maxDistance = maxDistance;
  output.gain.value = gain;
  input.connect(panner);
  panner.connect(output);
  return {
    input,
    panner,
    output,
    dispose() {
      input.disconnect();
      panner.disconnect();
      output.disconnect();
    }
  };
}
