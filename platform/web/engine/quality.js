/**
 * Presupuesto de pixeles y perfiles de calidad. Logica pura (sin DOM) para poder probarla en Node.
 */

export const QUALITY_PRESETS = {
  alto: { id: 'alto', label: 'Alto', dprCap: 2, resolutionScale: 1, detail: 1, particles: 1 },
  balanceado: { id: 'balanceado', label: 'Balanceado', dprCap: 1.5, resolutionScale: 0.85, detail: 0.75, particles: 0.6 },
  eco: { id: 'eco', label: 'ECO', dprCap: 1, resolutionScale: 0.6, detail: 0.5, particles: 0.3 },
};

export const QUALITY_IDS = ['auto', 'alto', 'balanceado', 'eco'];

/**
 * DPR efectivo del canvas: nunca por debajo de 1 ni por encima del tope del perfil.
 * @param {number} deviceDpr devicePixelRatio del navegador
 * @param {number} cap tope del perfil de calidad
 */
export function maxDpr(deviceDpr, cap = 2) {
  const device = Number.isFinite(deviceDpr) && deviceDpr > 0 ? deviceDpr : 1;
  const limit = Number.isFinite(cap) && cap > 0 ? cap : 1;
  return Math.max(1, Math.min(device, limit));
}

/** Escala final de la resolucion interna: DPR efectivo * escala del perfil. */
export function resolutionScale(deviceDpr, preset) {
  const profile = typeof preset === 'string' ? resolveQuality(preset, deviceDpr) : (preset || QUALITY_PRESETS.alto);
  return maxDpr(deviceDpr, profile.dprCap) * profile.resolutionScale;
}

/** Presupuesto de pixeles fisicos (ancho*alto*escala^2) para una ventana dada. */
export function pixelBudget(width, height, scale) {
  const w = Math.max(1, Math.floor(width * scale));
  const h = Math.max(1, Math.floor(height * scale));
  return { width: w, height: h, pixels: w * h };
}

/**
 * Perfil "auto": elige segun el hardware observable y la preferencia de movimiento reducido.
 * @param {object} info { deviceDpr, cores, memoryGb, reducedMotion }
 */
export function pickAutoPreset(info = {}) {
  const { deviceDpr = 1, cores = 4, memoryGb = 4, reducedMotion = false } = info;
  if (reducedMotion) return QUALITY_PRESETS.balanceado;
  if (cores <= 2 || memoryGb <= 2) return QUALITY_PRESETS.eco;
  if (deviceDpr >= 2.5 && cores >= 8 && memoryGb >= 8) return QUALITY_PRESETS.alto;
  if (cores >= 4 && memoryGb >= 4) return QUALITY_PRESETS.balanceado;
  return QUALITY_PRESETS.eco;
}

/** Devuelve el perfil resuelto para un id de calidad ('auto' | 'alto' | 'balanceado' | 'eco'). */
export function resolveQuality(id, deviceDpr = 1, info = {}) {
  if (id && id !== 'auto' && QUALITY_PRESETS[id]) return QUALITY_PRESETS[id];
  return pickAutoPreset({ deviceDpr, ...info });
}

export function isQualityId(id) {
  return QUALITY_IDS.includes(id);
}
