// Black Hole Fragment Shader — Horizonte de eventos + disco acreción + chorros

uniform float uTime;
uniform float uAudioEnergy;
uniform float uEventHorizonRadius;
uniform float uDiskInnerRadius;
uniform float uDiskOuterRadius;
uniform vec3 uDiskColorInner;
uniform vec3 uDiskColorOuter;
uniform vec3 uJetColor;
uniform float uDistortionStrength;

varying vec2 vUv;
varying vec3 vWorldPos;
varying vec3 vNormal;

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

float fbm(vec3 p) {
  float v = 0.0;
  float a = 0.5;
  vec3 f = p;
  for (int i = 0; i < 5; i++) {
    v += a * snoise(f);
    f *= 2.0;
    a *= 0.5;
  }
  return v;
}

// Disco de acreción con turbulencia magnética
float accretionDisk(vec3 pos, float time) {
  float r = length(pos.xz);
  float h = abs(pos.y);
  
  if (r < uDiskInnerRadius || r > uDiskOuterRadius) return 0.0;
  if (h > 0.05 * (1.0 + 0.5 * sin(r * 10.0 + time))) return 0.0;
  
  float normR = (r - uDiskInnerRadius) / (uDiskOuterRadius - uDiskInnerRadius);
  
  // Turbulencia magnética
  float turb = fbm(vec3(pos.xz * 5.0, time * 0.3)) * 0.3;
  float density = (1.0 - normR) * (0.7 + turb);
  
  // Espiral de acreción
  float theta = atan(pos.z, pos.x);
  float spiral = sin(theta * 4.0 - time * 2.0 + r * 8.0) * 0.15;
  density += spiral;
  
  return max(0.0, density);
}

// Chorros relativistas
float relativisticJet(vec3 pos, float time) {
  float r = length(pos.xz);
  float y = pos.y;
  
  if (r > 0.08) return 0.0;
  
  float jetLength = 2.5;
  float falloff = smoothstep(jetLength, 0.0, abs(y));
  float pulse = 0.5 + 0.5 * sin(time * 4.32 + y * 10.0);
  
  return falloff * pulse * 0.8;
}

void main() {
  float r = length(vWorldPos.xz);
  float y = vWorldPos.y;
  
  vec3 color = vec3(0.0);
  float alpha = 0.0;
  
  // 1. Horizonte de eventos (esfera negra perfecta)
  float horizonDist = length(vWorldPos) - uEventHorizonRadius;
  if (horizonDist < 0.01) {
    // Lente gravitacional: muestra fondo distorsionado
    float lens = smoothstep(0.0, 0.02, horizonDist + 0.01);
    color = vec3(0.0);
    alpha = 1.0 - lens * 0.3;
  }
  
  // 2. Disco de acreción
  float diskDensity = accretionDisk(vWorldPos, uTime);
  if (diskDensity > 0.0) {
    float normR = (r - uDiskInnerRadius) / (uDiskOuterRadius - uDiskInnerRadius);
    vec3 diskColor = mix(uDiskColorInner, uDiskColorOuter, normR);
    
    // Temperatura -> color (ley de Wien simplificada)
    float temp = 1.0 - normR;
    vec3 thermalColor = mix(vec3(1.0, 0.3, 0.1), vec3(1.0, 0.9, 0.5), temp);
    diskColor *= thermalColor;
    
    // Pulso de audio en disco
    diskDensity *= 1.0 + uAudioEnergy * 0.5 * sin(uTime * 4.32);
    
    color += diskColor * diskDensity;
    alpha = max(alpha, diskDensity * 0.9);
  }
  
  // 3. Chorros relativistas (bipolares)
  float jet = relativisticJet(vWorldPos, uTime);
  if (jet > 0.0) {
    color += uJetColor * jet;
    alpha = max(alpha, jet * 0.7);
  }
  
  // 4. Corona de fotones (anillo de Einstein)
  float photonRing = smoothstep(uEventHorizonRadius * 1.5, uEventHorizonRadius * 2.5, r) *
                     smoothstep(0.1, 0.0, abs(y)) *
                     0.3 * (1.0 + uAudioEnergy * 0.5);
  color += mix(uDiskColorInner, uDiskColorOuter, 0.5) * photonRing;
  alpha = max(alpha, photonRing);
  
  // 5. Distorsión gravitacional del fondo (simulado via alpha)
  if (r < uEventHorizonRadius * 4.0 && alpha < 0.1) {
    float lens = smoothstep(uEventHorizonRadius * 4.0, uEventHorizonRadius, r);
    alpha = max(alpha, lens * 0.05);
  }
  
  // Brillo final
  color = pow(color, vec3(0.9)); // gamma aproximado
  
  gl_FragColor = vec4(color, alpha);
}