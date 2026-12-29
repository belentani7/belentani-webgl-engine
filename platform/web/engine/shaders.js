/**
 * Shaders GLSL ES 3.00 como cadenas exportables. Sin archivos .glsl aparte: todo el engine
 * es texto ESM y se puede importar en Node para validar que las fuentes existen.
 */

export const GLSL_VERSION = '#version 300 es';

const vertex = (body) => `${GLSL_VERSION}
precision highp float;
${body}`;

const fragment = (body) => `${GLSL_VERSION}
precision highp float;
${body}`;

/* ------------------------------------------------------------ basico iluminado */

export const BASIC_VERTEX = vertex(`
in vec3 aPosition;
in vec3 aNormal;
in vec3 aColor;

uniform mat4 uProjection;
uniform mat4 uView;
uniform mat4 uModel;
uniform mat3 uNormalMatrix;
uniform float uTime;
uniform float uMotion;

out vec3 vNormal;
out vec3 vColor;
out vec3 vWorldPos;

void main() {
  float bob = sin(uTime * 0.9) * 0.06 * uMotion;
  float roll = sin(uTime * 0.7) * 0.035 * uMotion;
  float c = cos(roll);
  float s = sin(roll);
  mat3 rollMat = mat3(
    1.0, 0.0, 0.0,
    0.0,  c,   s,
    0.0, -s,   c
  );
  vec3 pos = rollMat * aPosition;
  pos.y += bob;

  vec4 world = uModel * vec4(pos, 1.0);
  vec4 view = uView * world;
  gl_Position = uProjection * view;

  vNormal = normalize(uNormalMatrix * (rollMat * aNormal));
  vColor = aColor;
  vWorldPos = world.xyz;
}
`);

export const BASIC_FRAGMENT = fragment(`
in vec3 vNormal;
in vec3 vColor;
in vec3 vWorldPos;

uniform vec3 uCameraPos;
uniform vec3 uLightDir;
uniform vec3 uLightColor;
uniform vec3 uAmbient;
uniform vec3 uFogColor;
uniform float uFogDensity;

out vec4 outColor;

void main() {
  vec3 n = normalize(vNormal);
  vec3 l = normalize(uLightDir);
  float diffuse = max(dot(n, l), 0.0);
  vec3 viewDir = normalize(uCameraPos - vWorldPos);
  vec3 halfRight = normalize(l + viewDir);
  float spec = pow(max(dot(n, halfRight), 0.0), 24.0) * 0.25;
  float rim = pow(1.0 - max(dot(n, viewDir), 0.0), 3.0) * 0.18;
  vec3 lit = vColor * (uAmbient + uLightColor * diffuse) + uLightColor * spec + vec3(rim);

  float dist = length(uCameraPos - vWorldPos);
  float fog = clamp(1.0 - exp(-uFogDensity * dist * dist), 0.0, 1.0);
  outColor = vec4(mix(lit, uFogColor, fog * 0.75), 1.0);
}
`);

/* ------------------------------------------------------------ oceano (Gerstner) */

export const OCEAN_VERTEX = vertex(`
in vec3 aPosition;

uniform mat4 uProjection;
uniform mat4 uView;
uniform mat4 uModel;
uniform float uTime;
uniform float uAmplitude;

out vec3 vNormal;
out float vHeight;
out float vCrest;
out vec3 vWorldPos;

// Ola de Gerstner: desplaza la superficie en las tres componentes.
void gerstner(vec2 p, vec2 dir, float amplitude, float wavelength, float speed, inout vec3 offset, inout vec3 tangent, inout vec3 bitangent) {
  float k = 6.28318530718 / wavelength;
  float c = sqrt(9.81 / k);
  float d = length(dir);
  vec2 dn = dir / max(d, 0.0001);
  float f = k * (dot(dn, p) - c * speed * uTime);
  float a = amplitude * uAmplitude;
  float sinF = sin(f);
  float cosF = cos(f);
  offset.x += dn.x * (a * cosF);
  offset.z += dn.y * (a * cosF);
  offset.y += a * sinF;
  tangent += vec3(-dn.x * dn.x * (a * k * sinF), dn.x * (a * k * cosF), -dn.x * dn.y * (a * k * sinF));
  bitangent += vec3(-dn.x * dn.y * (a * k * sinF), dn.y * (a * k * cosF), -dn.y * dn.y * (a * k * sinF));
}

void main() {
  vec2 p = aPosition.xz;
  vec3 offset = vec3(0.0);
  vec3 tangent = vec3(1.0, 0.0, 0.0);
  vec3 bitangent = vec3(0.0, 0.0, 1.0);

  gerstner(p, vec2( 1.0,  0.35), 0.42, 26.0, 1.00, offset, tangent, bitangent);
  gerstner(p, vec2(-0.7,  1.00), 0.26, 14.5, 1.15, offset, tangent, bitangent);
  gerstner(p, vec2( 0.4, -1.00), 0.14,  8.0, 1.35, offset, tangent, bitangent);
  gerstner(p, vec2(-1.0, -0.30), 0.07,  4.5, 1.60, offset, tangent, bitangent);

  vec3 displaced = vec3(aPosition.x, 0.0, aPosition.z) + offset;
  vec4 world = uModel * vec4(displaced, 1.0);
  gl_Position = uProjection * uView * world;

  vNormal = normalize(cross(bitangent, tangent));
  vHeight = offset.y;
  vCrest = clamp((offset.y - 0.25) * 1.6, 0.0, 1.0);
  vWorldPos = world.xyz;
}
`);

export const OCEAN_FRAGMENT = fragment(`
in vec3 vNormal;
in float vHeight;
in float vCrest;
in vec3 vWorldPos;

uniform vec3 uCameraPos;
uniform vec3 uLightDir;
uniform float uTime;
uniform float uFogDensity;

out vec4 outColor;

void main() {
  vec3 n = normalize(vNormal);
  vec3 l = normalize(uLightDir);
  vec3 v = normalize(uCameraPos - vWorldPos);

  float diffuse = max(dot(n, l), 0.0);
  vec3 deep = vec3(0.016, 0.086, 0.145);
  vec3 shallow = vec3(0.043, 0.318, 0.412);
  vec3 foam = vec3(0.78, 0.90, 0.94);

  vec3 base = mix(deep, shallow, clamp(diffuse * 1.25 + vHeight * 0.6, 0.0, 1.0));

  // Brillo especular del sol + destello de cresta
  vec3 h = normalize(l + v);
  float spec = pow(max(dot(n, h), 0.0), 64.0);
  float sparkle = pow(max(dot(n, h), 0.0), 8.0) * (0.35 + 0.35 * sin(uTime * 1.7 + vWorldPos.x * 0.6));

  float fresnel = pow(1.0 - max(dot(n, v), 0.0), 4.0);
  vec3 color = base + vec3(1.0, 0.94, 0.82) * (spec * 0.9 + sparkle * 0.18);
  color = mix(color, vec3(0.16, 0.34, 0.52), fresnel * 0.55);
  color = mix(color, foam, vCrest * 0.55);

  float dist = length(uCameraPos - vWorldPos);
  float fog = clamp(1.0 - exp(-uFogDensity * dist * dist), 0.0, 1.0);
  outColor = vec4(mix(color, vec3(0.09, 0.16, 0.24), fog), 1.0);
}
`);

/* ------------------------------------------------------------ galaxia (puntos) */

export const GALAXY_VERTEX = vertex(`
in vec3 aPosition;
in vec3 aColor;
in float aSeed;
in float aSize;

uniform mat4 uProjection;
uniform mat4 uView;
uniform mat4 uModel;
uniform float uTime;
uniform float uDpr;
uniform float uMotion;

out vec3 vColor;
out float vTwinkle;

void main() {
  // Rotacion diferencial: el nucleo gira mas despacio que los brazos.
  float radius = length(aPosition.xz);
  float angle = uTime * (0.16 + 0.9 / (1.0 + radius * 0.7)) * uMotion;
  float c = cos(angle);
  float s = sin(angle);
  vec3 pos = vec3(aPosition.x * c - aPosition.z * s, aPosition.y, aPosition.x * s + aPosition.z * c);

  vec4 world = uModel * vec4(pos, 1.0);
  vec4 view = uView * world;
  gl_Position = uProjection * view;

  float size = aSize * (240.0 / max(-view.z, 1.0)) * uDpr;
  gl_PointSize = clamp(size, 1.0, 26.0);
  vColor = aColor;
  vTwinkle = 0.65 + 0.35 * sin(uTime * 2.3 * uMotion + aSeed * 6.283);
}
`);

export const GALAXY_FRAGMENT = fragment(`
in vec3 vColor;
in float vTwinkle;

out vec4 outColor;

void main() {
  vec2 uv = gl_PointCoord - vec2(0.5);
  float d = length(uv);
  if (d > 0.5) discard;
  float glow = pow(1.0 - d * 2.0, 2.4);
  vec3 color = vColor * glow * (1.0 + vTwinkle * 0.8);
  outColor = vec4(color, glow * 0.9);
}
`);

/* ------------------------------------------------------------ malla de terreno */

export const TERRAIN_VERTEX = vertex(`
in vec3 aPosition;

uniform mat4 uProjection;
uniform mat4 uView;
uniform mat4 uModel;
uniform float uTime;
uniform float uAmplitude;

out vec3 vNormal;
out float vHeight;
out vec3 vWorldPos;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = hash(i);
  float b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0));
  float d = hash(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbm(vec2 p) {
  float value = 0.0;
  float amp = 0.5;
  for (int i = 0; i < 4; i++) {
    value += amp * noise(p);
    p *= 2.03;
    amp *= 0.5;
  }
  return value;
}

float terrainHeight(vec2 p) {
  float base = fbm(p * 0.05) * 7.0;
  float ridges = fbm(p * 0.16 + vec2(3.1, 7.7)) * 1.8;
  float swell = sin(p.x * 0.09 + uTime * 0.25) * 0.35;
  return (base + ridges - 2.6 + swell) * uAmplitude;
}

void main() {
  vec2 p = aPosition.xz;
  float h = terrainHeight(p);
  float eps = 0.35;
  float hx = terrainHeight(p + vec2(eps, 0.0));
  float hz = terrainHeight(p + vec2(0.0, eps));

  vec3 pos = vec3(p.x, h, p.y);
  vec3 tangent = vec3(eps, hx - h, 0.0);
  vec3 bitangent = vec3(0.0, hz - h, eps);

  vec4 world = uModel * vec4(pos, 1.0);
  gl_Position = uProjection * uView * world;

  vNormal = normalize(cross(bitangent, tangent));
  vHeight = h;
  vWorldPos = world.xyz;
}
`);

export const TERRAIN_FRAGMENT = fragment(`
in vec3 vNormal;
in float vHeight;
in vec3 vWorldPos;

uniform vec3 uCameraPos;
uniform vec3 uLightDir;
uniform float uFogDensity;

out vec4 outColor;

void main() {
  vec3 n = normalize(vNormal);
  vec3 l = normalize(uLightDir);

  float diffuse = max(dot(n, l), 0.0);
  float shadows = smoothstep(-0.2, 0.9, diffuse);

  vec3 low = vec3(0.06, 0.14, 0.19);
  vec3 mid = vec3(0.17, 0.38, 0.36);
  vec3 high = vec3(0.62, 0.68, 0.60);
  vec3 snow = vec3(0.92, 0.95, 0.98);

  float t = clamp(vHeight / 6.0, 0.0, 1.0);
  vec3 base = mix(low, mid, smoothstep(0.0, 0.45, t));
  base = mix(base, high, smoothstep(0.4, 0.8, t));
  base = mix(base, snow, smoothstep(0.72, 0.95, t) * max(n.y, 0.0));

  vec3 color = base * (0.32 + 0.86 * shadows);

  // Lineas de nivel suaves para leer la malla
  float band = abs(fract(vHeight * 0.7) - 0.5) * 2.0;
  float contour = 1.0 - smoothstep(0.86, 1.0, band);
  color = mix(color, vec3(0.02, 0.05, 0.08), contour * 0.24);

  float dist = length(uCameraPos - vWorldPos);
  float fog = clamp(1.0 - exp(-uFogDensity * dist * dist * 0.6), 0.0, 1.0);
  outColor = vec4(mix(color, vec3(0.06, 0.09, 0.13), fog), 1.0);
}
`);

export const GRID_FRAGMENT = fragment(`
in vec3 vNormal;
in float vHeight;
in vec3 vWorldPos;

uniform vec3 uCameraPos;
uniform vec3 uWireColor;
uniform float uFogDensity;

out vec4 outColor;

void main() {
  float dist = length(uCameraPos - vWorldPos);
  float fog = clamp(1.0 - exp(-uFogDensity * dist * dist * 0.6), 0.0, 1.0);
  float fade = clamp(1.0 - dist / 240.0, 0.0, 1.0);
  vec3 color = uWireColor * (0.35 + 0.65 * fade);
  outColor = vec4(mix(color, vec3(0.06, 0.09, 0.13), fog), 1.0 - fog * 0.35);
}
`);

/** Nombres de los programas disponibles, para tests y documentacion. */
export const SHADER_SETS = {
  basic: { vertex: BASIC_VERTEX, fragment: BASIC_FRAGMENT },
  ocean: { vertex: OCEAN_VERTEX, fragment: OCEAN_FRAGMENT },
  galaxy: { vertex: GALAXY_VERTEX, fragment: GALAXY_FRAGMENT },
  terrain: { vertex: TERRAIN_VERTEX, fragment: TERRAIN_FRAGMENT },
  grid: { vertex: TERRAIN_VERTEX, fragment: GRID_FRAGMENT },
};
