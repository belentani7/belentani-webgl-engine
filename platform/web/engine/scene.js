/**
 * Grafo de escena minimo: nodos con mount/unmount/update/render, camara orbital y
 * controles de puntero/teclado/rueda. Los metodos que tocan el DOM solo se ejecutan en el navegador.
 */

import { clamp, lookAt, mat4, perspective, v3sub, v3normalize, degToRad } from './math.js';

export const ORBIT_DEFAULTS = {
  distance: 9,
  minDistance: 2.2,
  maxDistance: 42,
  yaw: 0.6,
  pitch: 0.32,
  minPitch: -0.15,
  maxPitch: 1.32,
  fov: 52,
  near: 0.1,
  far: 420,
  rotateSpeed: 0.006,
  zoomSpeed: 0.0016,
  keyRotateStep: 0.09,
  keyZoomStep: 1.12,
};

/** Camara orbital alrededor de `target`. Sin DOM: usable en tests. */
export class OrbitCamera {
  constructor(options = {}) {
    const o = { ...ORBIT_DEFAULTS, ...options };
    this.target = o.target ? [...o.target] : [0, 0, 0];
    this.distance = o.distance;
    this.minDistance = o.minDistance;
    this.maxDistance = o.maxDistance;
    this.yaw = o.yaw;
    this.pitch = o.pitch;
    this.minPitch = o.minPitch;
    this.maxPitch = o.maxPitch;
    this.fov = degToRad(o.fov);
    this.near = o.near;
    this.far = o.far;
    this.rotateSpeed = o.rotateSpeed;
    this.zoomSpeed = o.zoomSpeed;
    this.keyRotateStep = o.keyRotateStep;
    this.keyZoomStep = o.keyZoomStep;
    this._eye = [0, 0, 0];
    this._view = mat4();
    this._proj = mat4();
    this._dirty = true;
    this.updateEye();
  }

  updateEye() {
    const cosPitch = Math.cos(this.pitch);
    this._eye = [
      this.target[0] + this.distance * cosPitch * Math.sin(this.yaw),
      this.target[1] + this.distance * Math.sin(this.pitch),
      this.target[2] + this.distance * cosPitch * Math.cos(this.yaw),
    ];
    this._dirty = true;
    return this._eye;
  }

  get eye() {
    return this._eye;
  }

  /** Gira la camara en radianes (delta de yaw y pitch). */
  orbit(deltaYaw, deltaPitch) {
    this.yaw += deltaYaw;
    this.pitch = clamp(this.pitch + deltaPitch, this.minPitch, this.maxPitch);
    this.updateEye();
    return this;
  }

  /** Zoom multiplicativo con limites duros. */
  zoom(factor) {
    this.distance = clamp(this.distance * factor, this.minDistance, this.maxDistance);
    this.updateEye();
    return this;
  }

  /** Distancia normalizada 0..1 (util para el HUD y los tests). */
  get zoomRatio() {
    return (this.distance - this.minDistance) / (this.maxDistance - this.minDistance);
  }

  reset() {
    const d = ORBIT_DEFAULTS;
    this.distance = d.distance;
    this.yaw = d.yaw;
    this.pitch = d.pitch;
    this.updateEye();
    return this;
  }

  viewMatrix() {
    return lookAt(this._view, this._eye, this.target, [0, 1, 0]);
  }

  projectionMatrix(aspect = 1) {
    return perspective(this._proj, this.fov, aspect || 1, this.near, this.far);
  }
}

/** Nodo base del grafo: contenedor con ciclo de vida. */
export class SceneNode {
  constructor(name = 'node') {
    this.name = name;
    this.children = [];
    this.parent = null;
    this.visible = true;
    this.mounted = false;
  }

  add(child) {
    if (!child) return this;
    child.parent = this;
    this.children.push(child);
    if (this.mounted && typeof child.mount === 'function') child.mount(this.renderer);
    return this;
  }

  remove(child) {
    const i = this.children.indexOf(child);
    if (i >= 0) {
      if (typeof child.unmount === 'function') child.unmount(this.renderer);
      child.parent = null;
      this.children.splice(i, 1);
    }
    return this;
  }

  mount(renderer) {
    this.renderer = renderer;
    this.mounted = true;
    for (const child of this.children) {
      if (typeof child.mount === 'function') child.mount(renderer);
    }
    return this;
  }

  unmount(renderer) {
    for (const child of this.children) {
      if (typeof child.unmount === 'function') child.unmount(renderer);
    }
    this.mounted = false;
    this.renderer = null;
    return this;
  }

  update(dt, time) {
    for (const child of this.children) {
      if (typeof child.update === 'function') child.update(dt, time);
    }
  }

  render(renderer, frame) {
    if (!this.visible) return;
    for (const child of this.children) {
      if (typeof child.render === 'function') child.render(renderer, frame);
    }
  }
}

/**
 * Escena raiz: agrupa nodos, guarda camara y color de fondo y delega el ciclo de vida.
 */
export class Scene extends SceneNode {
  constructor({ id = 'scene', title = '', background = [0.02, 0.03, 0.06], camera = {} } = {}) {
    super(id);
    this.id = id;
    this.title = title;
    this.background = background;
    this.camera = new OrbitCamera(camera);
  }

  /** Gancho opcional para recalcular recursos tras un cambio de calidad o tamano. */
  onQualityChange() {}
}

/**
 * Controles orbitales para un canvas: arrastre con puntero, rueda y teclado.
 * @returns {{dispose: () => void, update: (dt:number) => void}}
 */
export function attachOrbitControls(canvas, camera, options = {}) {
  const {
    autoRotate = true,
    autoRotateSpeed = 0.08,
    reducedMotion = false,
    onInteract = () => {},
  } = options;

  let dragging = false;
  let lastX = 0;
  let lastY = 0;
  let pointerId = null;
  let idle = 0;

  const style = canvas.style;
  const previousTouchAction = style.touchAction;
  style.touchAction = 'none';

  const setDragging = (value) => {
    dragging = value;
    canvas.dataset.dragging = value ? 'true' : 'false';
  };

  const onPointerDown = (ev) => {
    if (ev.button !== undefined && ev.button !== 0 && ev.pointerType === 'mouse') return;
    setDragging(true);
    pointerId = ev.pointerId;
    lastX = ev.clientX;
    lastY = ev.clientY;
    idle = 0;
    if (canvas.setPointerCapture) {
      try { canvas.setPointerCapture(ev.pointerId); } catch { /* noop */ }
    }
    onInteract();
  };

  const onPointerMove = (ev) => {
    if (!dragging || (pointerId !== null && ev.pointerId !== pointerId)) return;
    const dx = ev.clientX - lastX;
    const dy = ev.clientY - lastY;
    lastX = ev.clientX;
    lastY = ev.clientY;
    idle = 0;
    camera.orbit(-dx * camera.rotateSpeed, dy * camera.rotateSpeed);
  };

  const onPointerUp = (ev) => {
    if (pointerId !== null && ev.pointerId !== pointerId) return;
    setDragging(false);
    pointerId = null;
    if (canvas.releasePointerCapture) {
      try { canvas.releasePointerCapture(ev.pointerId); } catch { /* noop */ }
    }
  };

  const onWheel = (ev) => {
    ev.preventDefault();
    idle = 0;
    const delta = clamp(ev.deltaY, -240, 240);
    camera.zoom(1 + delta * camera.zoomSpeed);
    onInteract();
  };

  const onKeyDown = (ev) => {
    let handled = true;
    switch (ev.key) {
      case 'ArrowLeft': camera.orbit(-camera.keyRotateStep, 0); break;
      case 'ArrowRight': camera.orbit(camera.keyRotateStep, 0); break;
      case 'ArrowUp': camera.orbit(0, camera.keyRotateStep); break;
      case 'ArrowDown': camera.orbit(0, -camera.keyRotateStep); break;
      case '+':
      case '=': camera.zoom(1 / camera.keyZoomStep); break;
      case '-':
      case '_': camera.zoom(camera.keyZoomStep); break;
      case 'Home': camera.reset(); break;
      default: handled = false;
    }
    if (handled) {
      ev.preventDefault();
      idle = 0;
      onInteract();
    }
  };

  const onContextLost = (ev) => {
    ev.preventDefault();
    setDragging(false);
  };

  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerup', onPointerUp);
  canvas.addEventListener('pointercancel', onPointerUp);
  canvas.addEventListener('wheel', onWheel, { passive: false });
  canvas.addEventListener('keydown', onKeyDown);
  canvas.addEventListener('contextmenu', (ev) => ev.preventDefault());
  canvas.addEventListener('webglcontextlost', onContextLost);

  return {
    /** Deriva lenta cuando no hay interaccion; se desactiva con movimiento reducido. */
    update(dt) {
      if (reducedMotion || !autoRotate) return;
      idle += dt;
      if (dragging || idle < 1.2) return;
      camera.orbit(dt * autoRotateSpeed, 0);
    },
    dispose() {
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('pointercancel', onPointerUp);
      canvas.removeEventListener('wheel', onWheel);
      canvas.removeEventListener('keydown', onKeyDown);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      style.touchAction = previousTouchAction;
      delete canvas.dataset.dragging;
    },
  };
}

/** Direccion normalizada de la luz principal, compartida por todas las demos. */
export const DEFAULT_LIGHT_DIR = v3normalize(v3sub([6, 9, 4], [0, 0, 0]));
