import { renderScale } from '../lib/render-scale.mjs';

/** Limit physical pixels, including post-processing targets. */
export function boundedDpr(width, height, dpr, integrated) {
  return renderScale(width, height, dpr, integrated ? 2073600 : 8294400);
}
