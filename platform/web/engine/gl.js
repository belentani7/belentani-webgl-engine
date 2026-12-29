/**
 * Capa WebGL2: contexto, shaders, programas, buffers, VAO y dimensionado del canvas.
 * Todo se ejecuta dentro de funciones: importar este modulo en Node no toca el DOM.
 */

import { maxDpr } from './quality.js';

/** True si el entorno expone WebGL2 (no implica que el contexto se cree). */
export function webgl2Supported(canvas) {
  if (typeof document === 'undefined') return false;
  try {
    const probe = canvas || document.createElement('canvas');
    const gl = probe.getContext('webgl2');
    if (!gl) return false;
    const lose = gl.getExtension('WEBGL_lose_context');
    if (lose) lose.loseContext();
    return true;
  } catch {
    return false;
  }
}

/**
 * Crea el contexto WebGL2 sobre un canvas.
 * @returns {{ok: true, gl: WebGL2RenderingContext} | {ok: false, reason: string}}
 */
export function createContext(canvas, attrs = {}) {
  if (!canvas || typeof canvas.getContext !== 'function') {
    return { ok: false, reason: 'no_canvas' };
  }
  const options = {
    alpha: false,
    antialias: true,
    depth: true,
    stencil: false,
    powerPreference: 'high-performance',
    preserveDrawingBuffer: false,
    failIfMajorPerformanceCaveat: false,
    ...attrs,
  };
  let gl = null;
  try {
    gl = canvas.getContext('webgl2', options);
  } catch {
    gl = null;
  }
  if (!gl) return { ok: false, reason: 'webgl2_unavailable' };
  return { ok: true, gl };
}

export function compileShader(gl, type, source) {
  const shader = gl.createShader(type);
  if (!shader) throw new Error('shader_create_failed');
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(shader) || 'unknown';
    gl.deleteShader(shader);
    throw new Error(`shader_compile_failed: ${log}`);
  }
  return shader;
}

/**
 * Compila y enlaza un programa con cache de localizaciones de atributos y uniformes.
 * @returns {{program: WebGLProgram, attrib(name): number, uniform(name): WebGLUniformLocation|null}}
 */
export function compileProgram(gl, vertexSource, fragmentSource, label = 'program') {
  const vs = compileShader(gl, gl.VERTEX_SHADER, vertexSource);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, fragmentSource);
  const program = gl.createProgram();
  if (!program) throw new Error('program_create_failed');
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const log = gl.getProgramInfoLog(program) || 'unknown';
    gl.deleteProgram(program);
    throw new Error(`program_link_failed (${label}): ${log}`);
  }
  const uniforms = new Map();
  const attribs = new Map();
  return {
    program,
    label,
    attrib(name) {
      if (!attribs.has(name)) attribs.set(name, gl.getAttribLocation(program, name));
      return attribs.get(name);
    },
    uniform(name) {
      if (!uniforms.has(name)) uniforms.set(name, gl.getUniformLocation(program, name));
      return uniforms.get(name);
    },
  };
}

export function createBuffer(gl, target, data, usage = gl.STATIC_DRAW) {
  const buffer = gl.createBuffer();
  if (!buffer) throw new Error('buffer_create_failed');
  gl.bindBuffer(target, buffer);
  gl.bufferData(target, data, usage);
  return buffer;
}

/**
 * Crea un VAO a partir de atributos entrelazados o por atributo.
 * @param {WebGL2RenderingContext} gl
 * @param {object} def { attributes: [{name, size, data, stride?, offset?}], indices?: TypedArray, mode? }
 */
export function createMesh(gl, { attributes = [], indices = null, mode = gl.TRIANGLES }) {
  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  const buffers = [];
  let vertexCount = 0;
  for (const attr of attributes) {
    const buffer = createBuffer(gl, gl.ARRAY_BUFFER, attr.data);
    buffers.push(buffer);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.enableVertexAttribArray(attr.location);
    gl.vertexAttribPointer(attr.location, attr.size, gl.FLOAT, false, attr.stride || 0, attr.offset || 0);
    if (!attr.stride) vertexCount = attr.data.length / attr.size;
  }
  let indexCount = 0;
  let indexType = gl.UNSIGNED_SHORT;
  if (indices) {
    createBuffer(gl, gl.ELEMENT_ARRAY_BUFFER, indices);
    indexCount = indices.length;
    indexType = indices instanceof Uint32Array ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT;
  }
  gl.bindVertexArray(null);
  gl.bindBuffer(gl.ARRAY_BUFFER, null);
  return {
    vao,
    buffers,
    mode,
    indexCount,
    indexType,
    vertexCount,
    draw() {
      gl.bindVertexArray(vao);
      if (indexCount) gl.drawElements(mode, indexCount, indexType, 0);
      else gl.drawArrays(mode, 0, vertexCount);
    },
    dispose() {
      gl.deleteVertexArray(vao);
      for (const buffer of buffers) gl.deleteBuffer(buffer);
    },
  };
}

/**
 * Ajusta el almacen del canvas al tamano CSS * escala, con tope de DPR.
 * @returns {{width:number, height:number, changed:boolean}}
 */
export function resizeBackingStore(canvas, deviceDpr = 1, cap = 2, extraScale = 1) {
  const scale = maxDpr(deviceDpr, cap) * extraScale;
  const cssWidth = canvas.clientWidth || canvas.width || 1;
  const cssHeight = canvas.clientHeight || canvas.height || 1;
  const width = Math.max(1, Math.round(cssWidth * scale));
  const height = Math.max(1, Math.round(cssHeight * scale));
  const changed = canvas.width !== width || canvas.height !== height;
  if (changed) {
    canvas.width = width;
    canvas.height = height;
  }
  return { width, height, changed };
}

/**
 * Sube los uniforms de camara compartidos por todos los programas.
 * Las localizaciones inexistentes se ignoran (WebGL admite localizacion nula).
 */
export function applyCameraUniforms(gl, program, frame) {
  const u = (name) => program.uniform(name);
  gl.uniformMatrix4fv(u('uProjection'), false, frame.projection);
  gl.uniformMatrix4fv(u('uView'), false, frame.view);
  gl.uniform3fv(u('uCameraPos'), frame.cameraPos);
  gl.uniform1f(u('uTime'), frame.time);
  gl.uniform1f(u('uDpr'), frame.dpr);
  gl.uniform1f(u('uMotion'), frame.reducedMotion ? 0 : 1);
  return program;
}

/** Configuracion de estado por defecto del renderer. */
export function applyDefaultState(gl) {
  gl.enable(gl.DEPTH_TEST);
  gl.depthFunc(gl.LEQUAL);
  gl.enable(gl.CULL_FACE);
  gl.cullFace(gl.BACK);
  gl.clearColor(0.02, 0.03, 0.06, 1);
}
