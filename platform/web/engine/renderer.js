/**
 * Renderer: bucle de animacion, pausa por visibilidad, respeto a prefers-reduced-motion,
 * medicion de FPS por media movil y cambio de perfil de calidad en caliente.
 */

import { applyDefaultState, applyCameraUniforms, createContext, resizeBackingStore } from './gl.js';
import { attachOrbitControls } from './scene.js';
import { isQualityId, pickAutoPreset, resolveQuality } from './quality.js';
import { clamp } from './math.js';

/** Media movil de FPS sobre los ultimos N fotogramas. */
export class FpsMeter {
  constructor(samples = 30) {
    this.samples = Math.max(1, samples);
    this.durations = [];
    this.last = 0;
  }

  reset(now = 0) {
    this.durations.length = 0;
    this.last = now;
    return this;
  }

  /** Registra un instante (ms) y devuelve la media movil de FPS. */
  tick(now) {
    if (!Number.isFinite(now)) return this.average;
    if (!this.last) {
      this.last = now;
      return this.average;
    }
    const delta = now - this.last;
    this.last = now;
    if (delta <= 0) return this.average;
    if (delta > 1000) return this.reset(now).average; // hueco: no envenena la media
    this.durations.push(delta);
    if (this.durations.length > this.samples) this.durations.shift();
    return this.average;
  }

  get average() {
    if (!this.durations.length) return 0;
    const total = this.durations.reduce((sum, d) => sum + d, 0);
    return 1000 / (total / this.durations.length);
  }

  get samplesCount() {
    return this.durations.length;
  }
}

const prefersReducedMotion = () => {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
};

export class Renderer {
  /**
   * @param {HTMLCanvasElement} canvas
   * @param {object} [options] { quality, onStats, onError, maxDprCap }
   */
  constructor(canvas, options = {}) {
    const { quality = 'auto', onStats = () => {}, onError = () => {} } = options;
    this.canvas = canvas;
    this.onStats = onStats;
    this.onError = onError;
    this.fps = new FpsMeter(30);
    this.frames = 0;
    this.running = false;
    this.userPaused = false;
    this.hidden = false;
    this.reducedMotion = prefersReducedMotion();
    this.scene = null;
    this.controls = null;
    this.rafId = 0;
    this.lastTime = 0;
    this.clock = 0;
    this.dt = 0;
    this.qualityId = isQualityId(quality) ? quality : 'auto';
    this.info = {
      deviceDpr: typeof window !== 'undefined' ? (window.devicePixelRatio || 1) : 1,
      cores: typeof navigator !== 'undefined' ? (navigator.hardwareConcurrency || 4) : 4,
      memoryGb: typeof navigator !== 'undefined' ? (navigator.deviceMemory || 4) : 4,
      reducedMotion: this.reducedMotion,
    };
    this.profile = this.qualityId === 'auto'
      ? pickAutoPreset(this.info)
      : resolveQuality(this.qualityId, this.info.deviceDpr, this.info);

    const ctx = createContext(canvas);
    this.ok = ctx.ok;
    this.gl = ctx.ok ? ctx.gl : null;
    this.stats = { fps: 0, frames: 0, width: 0, height: 0, dpr: 1, quality: this.profile.id };

    if (!this.ok) {
      onError(ctx.reason || 'webgl2_unavailable');
      return;
    }

    this.gl ? applyDefaultState(this.gl) : null;
    this.resize();
    this._onVisibility = () => {
      this.hidden = typeof document !== 'undefined' && document.visibilityState === 'hidden';
      if (this.hidden) this._cancelFrame();
      else if (this.running) this._schedule();
    };
    this._onResize = () => { this.resize(); this.renderOnce(); };
    this._onLost = (ev) => { ev.preventDefault(); this._cancelFrame(); onError('context_lost'); };
    document.addEventListener('visibilitychange', this._onVisibility);
    window.addEventListener('resize', this._onResize);
    canvas.addEventListener('webglcontextlost', this._onLost);
  }

  /* ----------------------------------------------------------- calidad */

  get quality() {
    return this.profile;
  }

  setQuality(id) {
    if (!isQualityId(id)) return this.profile;
    this.qualityId = id;
    this.profile = id === 'auto'
      ? pickAutoPreset(this.info)
      : resolveQuality(id, this.info.deviceDpr, this.info);
    this.stats.quality = this.profile.id;
    this.resize();
    if (this.scene && typeof this.scene.onQualityChange === 'function') this.scene.onQualityChange(this);
    this.renderOnce();
    return this.profile;
  }

  /* ----------------------------------------------------------- tamano */

  resize() {
    if (!this.gl) return this.stats;
    const { width, height } = resizeBackingStore(
      this.canvas,
      this.info.deviceDpr,
      this.profile.dprCap,
      this.profile.resolutionScale,
    );
    this.gl.viewport(0, 0, width, height);
    this.stats.width = width;
    this.stats.height = height;
    this.stats.dpr = width / Math.max(1, this.canvas.clientWidth || width);
    return this.stats;
  }

  /* ----------------------------------------------------------- escena */

  setScene(scene) {
    if (this.scene === scene) return scene;
    if (this.scene) {
      if (this.controls) { this.controls.dispose(); this.controls = null; }
      this.scene.unmount(this);
    }
    this.scene = scene;
    if (!scene) return null;
    scene.mount(this);
    if (this.gl) {
      this.controls = attachOrbitControls(this.canvas, scene.camera, {
        reducedMotion: this.reducedMotion,
        onInteract: () => { if (this.reducedMotion || this.userPaused) this.renderOnce(); },
      });
    }
    this.renderOnce();
    return scene;
  }

  /* ----------------------------------------------------------- render */

  render(scene, camera, time) {
    const gl = this.gl;
    const active = scene || this.scene;
    if (!gl || !active) return false;
    const cam = camera || active.camera;
    const width = this.stats.width || this.canvas.width || 1;
    const height = this.stats.height || this.canvas.height || 1;
    const aspect = width / Math.max(1, height);
    const bg = active.background || [0.02, 0.03, 0.06];

    gl.viewport(0, 0, width, height);
    gl.clearColor(bg[0], bg[1], bg[2], 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    const frame = {
      gl,
      time,
      dt: this.dt,
      aspect,
      width,
      height,
      dpr: this.stats.dpr,
      quality: this.profile,
      projection: cam.projectionMatrix(aspect),
      view: cam.viewMatrix(),
      cameraPos: cam.eye,
      reducedMotion: this.reducedMotion,
    };
    this.frame = frame;
    active.render(this, frame);
    this.frames += 1;
    this.stats.frames = this.frames;
    return true;
  }

  /** Dibuja un fotograma con el reloj actual (usado en pausa / movimiento reducido). */
  renderOnce() {
    if (!this.ok) return false;
    return this.render(this.scene, null, this.clock);
  }

  /* ----------------------------------------------------------- bucle */

  start() {
    if (!this.ok || this.running) return this;
    this.running = true;
    this.userPaused = false;
    if (this.reducedMotion) {
      // Sin animacion: un fotograma fijo y repintado solo cuando hay interaccion.
      this.clock = 0.35;
      this.renderOnce();
      this._report();
      return this;
    }
    this.fps.reset(0);
    this.lastTime = 0;
    this._schedule();
    return this;
  }

  stop() {
    this.running = false;
    this._cancelFrame();
    return this;
  }

  pause() {
    this.userPaused = true;
    this._cancelFrame();
    return this;
  }

  resume() {
    this.userPaused = false;
    if (this.running && !this.hidden && !this.reducedMotion) {
      this.lastTime = 0;
      this._schedule();
    }
    return this;
  }

  togglePause() {
    if (this.userPaused) return this.resume();
    return this.pause();
  }

  _schedule() {
    if (this.rafId || !this.running || this.userPaused || this.hidden || this.reducedMotion) return;
    this.rafId = requestAnimationFrame((now) => this._frame(now));
  }

  _cancelFrame() {
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = 0;
    }
  }

  _frame(now) {
    this.rafId = 0;
    if (!this.running || this.userPaused || this.hidden) return;
    const previous = this.lastTime || now;
    const rawDt = (now - previous) / 1000;
    this.dt = clamp(rawDt, 0, 0.05);
    this.lastTime = now;
    this.clock += this.dt;

    if (this.controls) this.controls.update(this.dt);
    if (this.scene) this.scene.update(this.dt, this.clock);
    this.render(this.scene, null, this.clock);

    const fps = this.fps.tick(now);
    this.stats.fps = fps;
    this._report(now);
    this._schedule();
  }

  _report() {
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    if (now - (this._lastReport || 0) < 250) return;
    this._lastReport = now;
    try {
      this.onStats({ ...this.stats });
    } catch { /* un fallo del HUD nunca debe romper el bucle */ }
  }

  dispose() {
    this.stop();
    if (this.scene) {
      this.scene.unmount(this);
      this.scene = null;
    }
    if (this.controls) {
      this.controls.dispose();
      this.controls = null;
    }
    document.removeEventListener('visibilitychange', this._onVisibility);
    window.removeEventListener('resize', this._onResize);
    this.canvas.removeEventListener('webglcontextlost', this._onLost);
    const lose = this.gl && this.gl.getExtension('WEBGL_lose_context');
    if (lose) lose.loseContext();
  }
}

export { applyCameraUniforms };
