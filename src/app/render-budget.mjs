// Limit physical pixels, including post-processing targets.
export function boundedDpr(width, height, dpr, integrated) {
  const values = [width, height, dpr];
  if (values.some((value) => !Number.isFinite(value) || value <= 0)) {
    throw new RangeError('Invalid viewport');
  }
  const budget = integrated ? 2_073_600 : 8_294_400;
  return Math.min(dpr, Math.sqrt(budget / width / height));
}

// The caller passes a disposable probe context, never the active renderer.
export function classifyGPU(gl) {
  let rendererName = '';
  try {
    if (gl) {
      const debug = gl.getExtension('WEBGL_debug_renderer_info');
      rendererName = String(
        gl.getParameter(debug ? debug.UNMASKED_RENDERER_WEBGL : gl.RENDERER) || ''
      );
    }
  } catch {
    rendererName = '';
  } finally {
    try {
      gl?.getExtension('WEBGL_lose_context')?.loseContext();
    } catch {
      // An unavailable or already lost probe must not block startup.
    }
  }
  const lowPower = /uhd\s*620|hd\s*graphics|iris|intel\(r\)\s*uhd|swiftshader|llvmpipe|softpipe|software|mesa/i;
  const discrete = /nvidia|geforce|quadro|\brtx\b|\bgtx\b|radeon\s+rx\b|radeon\s+pro\b/i;
  const integrated = lowPower.test(rendererName) || !discrete.test(rendererName);
  return {
    integrated,
    subdivisions: integrated ? 32 : 64,
    maxDPR: integrated ? 1.25 : 2,
    label: integrated ? 'GPU Eco' : 'GPU High',
    maxStars: integrated ? 2000 : 5000,
    maxParticles: integrated ? 3000 : 10_000,
    enablePostProcessing: !integrated,
    enableVolumetric: !integrated
  };
}
