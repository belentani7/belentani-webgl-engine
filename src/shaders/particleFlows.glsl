// Particle Flows Shader — Flujos de partículas (fuentes de tráfico → tracks)
// Cometas/estelas que nacen en fuentes y vuelan hacia brazos espirales

uniform float uTime;
uniform float uAudioEnergy;
uniform float uFlowSpeed;
uniform int uParticlesPerSource;
uniform vec3 uGalaxyCenter;
uniform sampler2D uSourcePositions;   // posiciones de fuentes de tráfico
uniform sampler2D uTargetPositions;   // posiciones de tracks objetivo

attribute vec3 instanceStartPos;      // posición de fuente
attribute vec3 instanceTargetPos;     // posición objetivo (track)
attribute vec3 instanceColor;         // color de la fuente
attribute float instanceSourceId;     // ID de fuente
attribute float instanceParticleId;   // ID de partícula
attribute float instanceDelay;        // delay de emisión
attribute float instanceLifetime;     // vida total

varying vec3 vWorldPos;
varying vec3 vColor;
varying float vProgress;              // 0-1 a lo largo del camino
varying float vSourceId;
varying float vParticleId;
varying vec2 vUv;

// Simplex noise para turbulencia
vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 permute(vec4 x) { return mod289(((x * 34.0) + 1.0) * x); }
vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

float snoise(vec3 v) {
  const vec2 C = vec2(1.0/6.0, 1.0/3.0);
  const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
  vec3 i  = floor(v + dot(v, C.yyy));
  vec3 x0 = v - i + dot(i, C.xxx);
  vec3 g = step(x0.yzx, x0.xyz);
  vec3 l = 1.0 - g;
  vec3 i1 = min(g.xyz, l.zxy);
  vec3 i2 = max(g.xyz, l.zxy);
  vec3 x1 = x0 - i1 + C.xxx;
  vec3 x2 = x0 - i2 + C.yyy;
  vec3 x3 = x0 - D.yyy;
  i = mod289(i);
  vec4 p = permute(permute(permute(i.z + vec4(0.0, i1.z, i2.z, 1.0))
    + i.y + vec4(0.0, i1.y, i2.y, 1.0))
    + i.x + vec4(0.0, i1.x, i2.x, 1.0));
  float n_ = 1.0/7.0;
  vec3 ns = n_ * D.wyz - D.xzx;
  vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
  vec4 x_ = floor(j * ns.z);
  vec4 y_ = floor(j - 7.0 * x_);
  vec4 x = x_ * ns.x + ns.yyyy;
  vec4 y = y_ * ns.x + ns.yyyy;
  vec4 h = 1.0 - abs(x) - abs(y);
  vec4 b0 = vec4(x.xy, y.xy);
  vec4 b1 = vec4(x.zw, y.zw);
  vec4 s0 = floor(b0) * 2.0 + 1.0;
  vec4 s1 = floor(b1) * 2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));
  vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
  vec4 a1 = b1.xzyw + s1.xzyw * sh.xxyy;
  vec3 p0 = vec3(a0.xy, h.x);
  vec3 p1 = vec3(a0.zw, h.y);
  vec3 p2 = vec3(a1.xy, h.z);
  vec3 p3 = vec3(a1.zw, h.w);
  vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2,p2), dot(p3,p3)));
  p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
  vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
  m = m * m;
  return 42.0 * dot(m*m, vec4(dot(p0,x0), dot(p1,x1), dot(p2,x2), dot(p3,x3)));
}

float fbm(vec3 p, float time) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 3; i++) {
    v += a * snoise(p + vec3(time * 0.01, 0.0, time * 0.015));
    p *= 2.0;
    a *= 0.5;
  }
  return v;
}

// Curva de Bézier cúbica para trayectoria suave
vec3 bezierCurve(vec3 p0, vec3 p1, vec3 p2, vec3 p3, float t) {
  float mt = 1.0 - t;
  float mt2 = mt * mt;
  float mt3 = mt2 * mt;
  float t2 = t * t;
  float t3 = t2 * t;
  return mt3 * p0 + 3.0 * mt2 * t * p1 + 3.0 * mt * t2 * p2 + t3 * p3;
}

void main() {
  vUv = uv;
  vColor = instanceColor;
  vSourceId = instanceSourceId;
  vParticleId = instanceParticleId;
  
  // Tiempo local de esta partícula
  float localTime = uTime - instanceDelay;
  
  // Si no ha nacido aún, ocultar
  if (localTime < 0.0) {
    gl_Position = vec4(0.0, 0.0, -100.0, 0.0);
    return;
  }
  
  // Progreso 0-1
  float progress = mod(localTime * uFlowSpeed / instanceLifetime, 1.0);
  vProgress = progress;
  
  // Puntos de control para curva suave
  vec3 p0 = instanceStartPos;
  vec3 p3 = instanceTargetPos;
  vec3 mid = mix(p0, p3, 0.5);
  vec3 toGalaxy = uGalaxyCenter - mid;
  float dist = length(toGalaxy);
  
  // Puntos de control curvados hacia el centro galáctico
  vec3 p1 = p0 + normalize(mid - p0) * dist * 0.3 + normalize(toGalaxy) * dist * 0.2;
  vec3 p2 = p3 + normalize(mid - p3) * dist * 0.3 + normalize(toGalaxy) * dist * 0.2;
  
  // Posición en la curva
  vec3 pos = bezierCurve(p0, p1, p2, p3, progress);
  
  // Turbulencia en el camino
  float turb = fbm(pos * 0.5, uTime) * 0.1;
  pos += normalize(cross(normalize(pos - uGalaxyCenter), vec3(0.0, 1.0, 0.0))) * turb;
  
  // Pulso de audio
  float audioPulse = sin(uTime * 4.32 + instanceParticleId) * uAudioEnergy * 0.02;
  pos += normalize(pos - uGalaxyCenter) * audioPulse;
  
  // Billboarding
  vec3 cameraPos = (inverse(viewMatrix) * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
  vec3 toCamera = normalize(cameraPos - pos);
  vec3 up = vec3(0.0, 1.0, 0.0);
  vec3 right = normalize(cross(up, toCamera));
  up = cross(toCamera, right);
  
  // Tamaño variable (crece y decrece)
  float size = 0.05 * sin(progress * 3.14159) * (1.0 + instanceParticleId * 0.01);
  
  vec3 offset = (vUv.x - 0.5) * right * size + (vUv.y - 0.5) * up * size;
  vec3 finalPos = pos + offset;
  
  gl_Position = projectionMatrix * viewMatrix * vec4(finalPos, 1.0);
}