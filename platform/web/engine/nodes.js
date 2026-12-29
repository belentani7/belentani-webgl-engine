/**
 * Nodo reutilizable que dibuja una malla con un programa GLSL. Concentra el estado
 * WebGL para que las demos solo declaren atributos, uniforms y datos.
 */

import { applyCameraUniforms, applyDefaultState, compileProgram, createMesh } from './gl.js';
import { mat4 } from './math.js';
import { SceneNode } from './scene.js';

function setUniform(gl, program, name, value) {
  const location = program.uniform(name);
  if (location === null || location === undefined) return;
  if (typeof value === 'number') {
    gl.uniform1f(location, value);
  } else if (typeof value === 'boolean') {
    gl.uniform1f(location, value ? 1 : 0);
  } else if (value && (Array.isArray(value) || value instanceof Float32Array)) {
    if (value.length === 16) gl.uniformMatrix4fv(location, false, value);
    else if (value.length === 9) gl.uniformMatrix3fv(location, false, value);
    else if (value.length === 4) gl.uniform4fv(location, value);
    else if (value.length === 3) gl.uniform3fv(location, value);
    else if (value.length === 2) gl.uniform2fv(location, value);
    else gl.uniform1fv(location, value);
  }
}

export class ShaderNode extends SceneNode {
  /**
   * @param {string} name
   * @param {object} options
   *   shaders: {vertex, fragment}
   *   attributes: [{name, data, size}]  datos por vertice (no entrelazados)
   *   indices?: TypedArray
   *   mode?: number (gl.TRIANGLES | gl.POINTS | gl.LINES)
   *   uniforms?: Record<string, number|number[]|Float32Array|((frame)=>value)>
   *   state?: {blend, depthTest, depthMask, cull, order}
   *   onUniforms?: (gl, program, frame) => void
   */
  constructor(name, options = {}) {
    super(name);
    this.options = options;
    this.program = null;
    this.mesh = null;
    this.model = mat4();
  }

  mount(renderer) {
    const gl = renderer.gl;
    if (!gl) throw new Error('no_gl');
    this.renderer = renderer;
    const { shaders, mode } = this.options;
    const attributes = typeof this.options.attributes === 'function'
      ? this.options.attributes(renderer)
      : (this.options.attributes || []);
    const indices = typeof this.options.indices === 'function'
      ? this.options.indices(renderer)
      : this.options.indices;
    this.program = compileProgram(gl, shaders.vertex, shaders.fragment, this.name);
    const resolved = attributes.map((attr) => ({ ...attr, location: this.program.attrib(attr.name) }));
    this.mesh = createMesh(gl, { attributes: resolved, indices, mode: mode ?? gl.TRIANGLES });
    if (typeof this.options.onMount === 'function') this.options.onMount(gl, this);
    this.mounted = true;
    return this;
  }

  unmount(renderer) {
    const gl = (renderer && renderer.gl) || (this.renderer && this.renderer.gl);
    if (gl) {
      if (this.mesh) this.mesh.dispose();
      if (this.program && this.program.program) gl.deleteProgram(this.program.program);
    }
    this.mesh = null;
    this.program = null;
    this.renderer = null;
    this.mounted = false;
    return this;
  }

  _applyState(gl) {
    const state = this.options.state || {};
    if (state.depthTest === false) gl.disable(gl.DEPTH_TEST);
    else gl.enable(gl.DEPTH_TEST);
    gl.depthMask(state.depthMask !== false);
    if (state.cull === false) gl.disable(gl.CULL_FACE);
    else gl.enable(gl.CULL_FACE);
    if (state.blend === 'additive') {
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
    } else if (state.blend === 'alpha') {
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    } else {
      gl.disable(gl.BLEND);
    }
  }

  render(renderer, frame) {
    if (!this.visible || !this.mesh || !this.program) return;
    const gl = renderer.gl;
    this._applyState(gl);
    gl.useProgram(this.program.program);
    applyCameraUniforms(gl, this.program, frame);

    const uniforms = this.options.uniforms || {};
    for (const [name, value] of Object.entries(uniforms)) {
      setUniform(gl, this.program, name, typeof value === 'function' ? value(frame) : value);
    }
    if (typeof this.options.onUniforms === 'function') {
      this.options.onUniforms(gl, this.program, frame, this);
    }
    this.mesh.draw();
    applyDefaultState(gl);
    gl.disable(gl.BLEND);
    gl.depthMask(true);
  }
}

/** Escribe el color de fondo del canvas (usado por demos con degradado). */
export function clearToColor(gl, rgb) {
  gl.clearColor(rgb[0], rgb[1], rgb[2], 1);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
}
