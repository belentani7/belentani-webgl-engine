/** Limit physical pixels, including post-processing targets. */
export function boundedDpr(width, height, dpr, integrated) {
  const values = [width, height, dpr];
  if (!values.every(x => Number.isFinite(x) && x > 0)) throw new RangeError('Invalid viewport');
  const budget = integrated ? 2073600 : 8294400;
  return Math.min(dpr, Math.sqrt(budget / width / height));
}
