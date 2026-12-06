// Dark Matter Fragment Shader — Filamentos WhatsApp con lente gravitacional

uniform float uTime;
uniform float uAudioEnergy;
uniform vec3 uDarkMatterColor;
uniform float uGravitationalLensing;
uniform vec3 uGalaxyCenter;

varying vec3 vWorldPos;
varying vec2 vUv;
varying float vFilamentId;
varying float vFilamentPhase;
varying vec3 vFilamentCenter; // Centro precomputado desde vertex shader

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

// Lente gravitacional: materia oscura curva la luz
vec3 gravitationalLens(vec3 viewDir, vec3 pos, float lensStrength) {
  vec3 toCenter = uGalaxyCenter - pos;
  float dist = length(toCenter);
  if (dist < 10.0) {
    float strength = lensStrength * (10.0 / dist) * (10.0 / dist);
    return normalize(viewDir + normalize(toCenter) * strength * 0.01);
  }
  return viewDir;
}

void main() {
  // Usar centro precomputado desde vertex shader
  vec3 center = vFilamentCenter;
  vec3 toCenter = vWorldPos - center;
  float distToCenter = length(toCenter);
  
  // Radio del tubo (debe coincidir con vertex shader)
  float tubeRadius = 0.03 * (1.0 + 0.5 * sin(uTime * 2.0 + vFilamentId));
  
  // Perfil gaussiano del filamento
  float profile = exp(-distToCenter * distToCenter / (2.0 * tubeRadius * tubeRadius));
  
  // Variación a lo largo del filamento (usar phase interpolada)
  float longitudinal = 0.5 + 0.5 * sin(vFilamentPhase * 20.0 + uTime * 0.5 + vFilamentId);
  profile *= longitudinal;
  
  // Ruido de estructura
  float noise = fbm(vWorldPos * 2.0, uTime) * 0.3;
  profile = max(0.0, profile + noise - 0.2);
  
  // Color: verde WhatsApp con variación
  vec3 color = uDarkMatterColor;
  
  // Brillo por proximidad al centro galáctico
  float distToGalaxy = length(vWorldPos - uGalaxyCenter);
  float centralGlow = smoothstep(10.0, 1.0, distToGalaxy) * 0.3;
  color += vec3(0.15, 0.8, 0.4) * centralGlow;
  
  // Pulso de audio (432 Hz)
  float audioPulse = 1.0 + uAudioEnergy * 0.6 * sin(uTime * 4.32 + vFilamentId);
  color *= audioPulse;
  
  // Efecto de "materia oscura": apenas visible, solo brilla donde hay masa
  float alpha = profile * 0.4 * (0.3 + centralGlow);
  
  // Lente gravitacional simulada en alpha (donde hay filamento, más opacidad)
  float lensing = uGravitationalLensing * smoothstep(5.0, 1.0, distToGalaxy) * profile;
  alpha += lensing * 0.1;
  
  // Solo renderizar si hay suficiente densidad
  if (profile < 0.05) discard;
  
  gl_FragColor = vec4(color, alpha);
}