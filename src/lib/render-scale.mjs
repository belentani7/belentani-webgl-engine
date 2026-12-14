/** Limit drawing-buffer dimensions without changing the CSS viewport.
 * @param {number} width
 * @param {number} height
 * @param {number} dpr
 * @param {number} maxPixels
 */
export function renderScale(width, height, dpr, maxPixels) {
  if (![width, height, dpr, maxPixels].every((n) => Number.isFinite(n) && n > 0)) {
    throw new RangeError('Invalid render budget');
  }
  return Math.min(dpr, Math.sqrt(maxPixels / (width * height)));
}
