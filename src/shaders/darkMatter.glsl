// Dark Matter Shader — Materia oscura WhatsApp (filamentos invisibles, lente gravitacional)
// Representa la difusión privada: 48 shares WhatsApp+clipboard = 75% del total

uniform float uTime;
uniform float uAudioEnergy;
uniform float uFilamentCount;
uniform vec3 uDarkMatterColor;
uniform float uGravitationalLensing;
uniform vec3 uGalaxyCenter;

varying vec3 vWorldPos;
varying vec2 vUv;
varying float vFilamentId;
varying float vFilamentPhase;
varying vec3 vFilamentCenter; // Centro del filamento precomputado en vertex

// Simplex noise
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
  for (int i = 0; i < 4; i++) {
    v += a * snoise(p + vec3(time * 0.005, 0.0, time * 0.003));
    p *= 2.0;
    a *= 0.5;
  }
  return v;
}

// Filamento de materia oscura (curva bezier 3D con ruido)
vec3 filamentPath(float t, float filamentId, float time) {
  // Puntos de control pseudo-aleatorios basados en filamentId
  float seed = filamentId * 123.456;
  vec3 p0 = vec3(
    sin(seed) * 8.0,
    cos(seed * 1.3) * 4.0,
    sin(seed * 1.7) * 8.0
  );
  vec3 p1 = vec3(
    sin(seed + 1.0) * 5.0,
    cos(seed * 1.5 + 1.0) * 6.0,
    sin(seed * 1.9 + 1.0) * 5.0
  );
  vec3 p2 = vec3(
    sin(seed + 2.0) * 2.0,
    cos(seed * 1.7 + 2.0) * 2.0,
    sin(seed * 2.1 + 2.0) * 2.0
  );
  vec3 p3 = uGalaxyCenter + vec3(
    sin(seed + 3.0) * 0.5,
    cos(seed * 1.9 + 3.0) * 0.5,
    sin(seed * 2.3 + 3.0) * 0.5
  );
  
  // Bezier cúbica
  float u = t;
  float u2 = u * u;
  float u3 = u2 * u;
  float mt = 1.0 - u;
  float mt2 = mt * mt;
  float mt3 = mt2 * mt;
  
  vec3 pos = mt3 * p0 + 3.0 * mt2 * u * p1 + 3.0 * mt * u2 * p2 + u3 * p3;
  
  // Ruido para estructura filamentosa
  float noise = fbm(pos * 0.5 + vec3(time * 0.02, 0.0, time * 0.01), time);
  pos += normalize(cross(normalize(pos - uGalaxyCenter), vec3(0.0, 1.0, 0.0))) * noise * 0.3;
  
  return pos;
}

void main() {
  vWorldPos = (modelMatrix * vec4(position, 1.0)).xyz;
  vUv = uv;
  
  // Asignar filamento ID basado en posición en geometría instanced
  float filamentIndex = mod(position.x * 100.0 + position.y * 1000.0, uFilamentCount);
  vFilamentId = filamentIndex;
  vFilamentPhase = position.z; // parámetro t a lo largo del filamento
  
  // Geometría: tubo alrededor del filamento - PRECOMPUTAR CENTRO
  vec3 center = filamentPath(vFilamentPhase, vFilamentId, uTime);
  vFilamentCenter = center; // Pasar al fragment shader
  
  vec3 toCenter = vWorldPos - center;
  float tubeRadius = 0.03 * (1.0 + 0.5 * sin(uTime * 2.0 + vFilamentId));
  
  // Desplazar vértice hacia la superficie del tubo
  vec3 newPos = center + normalize(toCenter) * tubeRadius;
  
  // Pulso de audio (432 Hz)
  float audioPulse = sin(uTime * 4.32 + vFilamentId * 0.5) * uAudioEnergy * 0.02;
  newPos += normalize(newPos - uGalaxyCenter) * audioPulse;
  
  gl_Position = projectionMatrix * viewMatrix * vec4(newPos, 1.0);
}