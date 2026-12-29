/**
 * Constructores de geometria sin dependencias: rejillas, cajas, cascos low-poly y
 * utilidades de normales. Trabajan sobre arrays JS, sin tocar WebGL.
 */

import { v3cross, v3normalize, v3sub, quatFromEuler, quatToMat4, transformPoint } from './math.js';

/** Rejilla plana en el plano XZ. Devuelve posiciones, indices de triangulos y de lineas. */
export function buildGrid(size = 120, divisions = 96) {
  const n = Math.max(1, Math.floor(divisions));
  const step = size / n;
  const half = size / 2;
  const positions = new Float32Array((n + 1) * (n + 1) * 3);
  let p = 0;
  for (let i = 0; i <= n; i += 1) {
    for (let j = 0; j <= n; j += 1) {
      positions[p] = -half + j * step;
      positions[p + 1] = 0;
      positions[p + 2] = -half + i * step;
      p += 3;
    }
  }
  const triangles = new Uint32Array(n * n * 6);
  const lines = new Uint32Array(n * (n + 1) * 4);
  let t = 0;
  let l = 0;
  const row = n + 1;
  for (let i = 0; i < n; i += 1) {
    for (let j = 0; j < n; j += 1) {
      const a = i * row + j;
      const b = a + 1;
      const c = a + row;
      const d = c + 1;
      triangles[t] = a; triangles[t + 1] = c; triangles[t + 2] = b;
      triangles[t + 3] = b; triangles[t + 4] = c; triangles[t + 5] = d;
      t += 6;
    }
  }
  for (let i = 0; i <= n; i += 1) {
    for (let j = 0; j < n; j += 1) {
      const a = i * row + j;
      lines[l] = a; lines[l + 1] = a + 1;
      l += 2;
      const b = j * row + i;
      lines[l] = b; lines[l + 1] = b + row;
      l += 2;
    }
  }
  return { positions, triangles, lines, divisions: n, size };
}

/** Acumulador de mallas con color por vertice y normales planas. */
export class MeshBuilder {
  constructor() {
    this.positions = [];
    this.normals = [];
    this.colors = [];
    this.indices = [];
  }

  _pushVertex(point, normal, color) {
    this.positions.push(point[0], point[1], point[2]);
    this.normals.push(normal[0], normal[1], normal[2]);
    this.colors.push(color[0], color[1], color[2]);
    return this.positions.length / 3 - 1;
  }

  /** Triangulo con winding antihorario visto desde el lado de la normal. */
  addTriangle(a, b, c, color = [0.8, 0.8, 0.8]) {
    const normal = v3normalize(v3cross(v3sub(b, a), v3sub(c, a)));
    const i0 = this._pushVertex(a, normal, color);
    const i1 = this._pushVertex(b, normal, color);
    const i2 = this._pushVertex(c, normal, color);
    this.indices.push(i0, i1, i2);
    return this;
  }

  /** Triangulo visible por las dos caras. */
  addTriangleDouble(a, b, c, color = [0.8, 0.8, 0.8]) {
    this.addTriangle(a, b, c, color);
    this.addTriangle(a, c, b, color);
    return this;
  }

  addQuad(a, b, c, d, color = [0.8, 0.8, 0.8]) {
    this.addTriangle(a, b, c, color);
    this.addTriangle(a, c, d, color);
    return this;
  }

  /**
   * Caja o tronco: cara trasera con ancho/alto `back`, cara delantera con `front`.
   * @param {object} def { back: {y, width, height}, front: {y, width, height}, z0, z1, x?, color }
   */
  addTaperedBox({ z0 = -1, z1 = 1, x = 0, y = 0, back, front, color = [0.8, 0.8, 0.8] }) {
    const b = { width: back.width, height: back.height, y: y + (back.dy || 0) };
    const f = { width: front.width, height: front.height, y: y + (front.dy || 0) };
    const bhl = x - b.width / 2, bhr = x + b.width / 2;
    const fhl = x - f.width / 2, fhr = x + f.width / 2;
    const bb = b.y - b.height / 2, bt = b.y + b.height / 2;
    const fb = f.y - f.height / 2, ft = f.y + f.height / 2;

    const v = {
      b00: [bhl, bb, z0], b10: [bhr, bb, z0], b11: [bhr, bt, z0], b01: [bhl, bt, z0],
      f00: [fhl, fb, z1], f10: [fhr, fb, z1], f11: [fhr, ft, z1], f01: [fhl, ft, z1],
    };
    // tapa trasera (-z) y delantera (+z)
    this.addQuad(v.b10, v.b00, v.b01, v.b11, color);
    this.addQuad(v.f00, v.f10, v.f11, v.f01, color);
    // laterales (+x y -x)
    this.addQuad(v.b10, v.b11, v.f11, v.f10, color);
    this.addQuad(v.b00, v.f00, v.f01, v.b01, color);
    // suelo (-y) y cubierta (+y)
    this.addQuad(v.b00, v.b10, v.f10, v.f00, color);
    this.addQuad(v.b01, v.f01, v.f11, v.b11, color);
    return this;
  }

  /** Aplica una transformacion rigida (traslacion + rotacion Euler) a todo lo acumulado. */
  transform(position = [0, 0, 0], rotation = [0, 0, 0]) {
    const m = quatToMat4(new Float32Array(16), quatFromEuler(rotation));
    m[12] = position[0];
    m[13] = position[1];
    m[14] = position[2];
    for (let i = 0; i < this.positions.length; i += 3) {
      const p = transformPoint(m, [this.positions[i], this.positions[i + 1], this.positions[i + 2]]);
      this.positions[i] = p[0];
      this.positions[i + 1] = p[1];
      this.positions[i + 2] = p[2];
      const n = transformPoint([m[0], m[1], m[2], 0, m[4], m[5], m[6], 0, m[8], m[9], m[10], 0, 0, 0, 0, 1],
        [this.normals[i], this.normals[i + 1], this.normals[i + 2]]);
      this.normals[i] = n[0];
      this.normals[i + 1] = n[1];
      this.normals[i + 2] = n[2];
    }
    return this;
  }

  build() {
    return {
      positions: new Float32Array(this.positions),
      normals: new Float32Array(this.normals),
      colors: new Float32Array(this.colors),
      indices: new Uint32Array(this.indices),
      vertexCount: this.positions.length / 3,
      indexCount: this.indices.length,
    };
  }
}

/** Normales suaves por vertice para una malla indexada. */
export function computeSmoothNormals(positions, indices) {
  const normals = new Float32Array(positions.length);
  for (let i = 0; i < indices.length; i += 3) {
    const ia = indices[i] * 3;
    const ib = indices[i + 1] * 3;
    const ic = indices[i + 2] * 3;
    const a = [positions[ia], positions[ia + 1], positions[ia + 2]];
    const b = [positions[ib], positions[ib + 1], positions[ib + 2]];
    const c = [positions[ic], positions[ic + 1], positions[ic + 2]];
    const n = v3cross(v3sub(b, a), v3sub(c, a));
    for (const idx of [ia, ib, ic]) {
      normals[idx] += n[0];
      normals[idx + 1] += n[1];
      normals[idx + 2] += n[2];
    }
  }
  for (let i = 0; i < normals.length; i += 3) {
    const n = v3normalize([normals[i], normals[i + 1], normals[i + 2]]);
    normals[i] = n[0];
    normals[i + 1] = n[1];
    normals[i + 2] = n[2];
  }
  return normals;
}
