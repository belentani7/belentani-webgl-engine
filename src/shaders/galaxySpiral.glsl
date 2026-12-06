// Galaxy Spiral Arms Shader — Brazos espirales de familias artísticas
// Basado en densidad de onda de Lin-Shu + ruido procedural

uniform float uTime;
uniform float uSpeed;
uniform float uAudioEnergy;
uniform int uArmCount;
uniform float uBaseRadius;
uniform float uMaxRadius;
uniform float uArmWidth;
uniform vec3 uColorA;
uniform vec3 uColorB;
uniform vec3 uColorC;

varying vec2 vUv;
varying vec3 vWorldPos;
varying float vArmIndex;
varying float vRadius;
varying float vDensity;

// Simplex 3D noise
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

// FBM para estructura de brazo
float fbm(vec3 p, int octaves) {
  float value = 0.0;
  float amplitude = 0.5;
  float frequency = 1.0;
  for (int i = 0; i < 6; i++) {
    if (i >= octaves) break;
    value += amplitude * snoise(p * frequency);
    amplitude *= 0.5;
    frequency *= 2.0;
  }
  return value;
}

// Función de brazo espiral logarítmico
float spiralArm(float theta, float r, int armIndex, int totalArms) {
  float b = 0.15; // factor de enrollamiento
  float armPhase = float(armIndex) * 6.28318530718 / float(totalArms);
  float spiralTheta = theta - b * log(r / uBaseRadius) - armPhase;
  float armWidth = uArmWidth * (1.0 + 0.3 * sin(uTime * 0.1 + float(armIndex)));
  return exp(-spiralTheta * spiralTheta / (2.0 * armWidth * armWidth));
}

void main() {
  vUv = uv;
  vWorldPos = (modelMatrix * vec4(position, 1.0)).xyz;
  
  // Coordenadas polares en plano XZ
  float r = length(vWorldPos.xz);
  float theta = atan(vWorldPos.z, vWorldPos.x);
  
  // Normalizar radio
  float normR = smoothstep(uBaseRadius, uMaxRadius, r);
  vRadius = normR;
  
  // Determinar qué brazo estamos en
  float maxDensity = 0.0;
  float bestArm = 0.0;
  float totalDensity = 0.0;
  
  for (int i = 0; i < 14; i++) {
    if (i >= uArmCount) break;
    float density = spiralArm(theta, r, i, uArmCount);
    // Añadir ruido para estructura filamentosa
    float noise = fbm(vec3(vWorldPos.xz * 0.5, uTime * uSpeed * 0.05), 4) * 0.3;
    density = max(0.0, density + noise - 0.15);
    totalDensity += density;
    if (density > maxDensity) {
      maxDensity = density;
      bestArm = float(i);
    }
  }
  
  vArmIndex = bestArm;
  vDensity = maxDensity;
  
  // Geometría: disco delgado con grosor variable
  float thickness = 0.08 * (1.0 - normR * 0.5) * (0.5 + maxDensity * 2.0);
  float heightFactor = 1.0 - abs(vWorldPos.y) / thickness;
  heightFactor = smoothstep(0.0, 1.0, heightFactor);
  
  // Desplazamiento vertical por onda de densidad
  float wave = sin(theta * 8.0 + uTime * uSpeed * 2.0) * 0.02 * maxDensity;
  float verticalDisp = wave * heightFactor;
  
  vec3 newPos = vWorldPos;
  newPos.y += verticalDisp;
  
  // Pulso de audio
  float audioPulse = sin(r * 3.0 - uTime * 4.32) * uAudioEnergy * 0.05;
  newPos += normalize(newPos) * audioPulse * maxDensity;
  
  gl_Position = projectionMatrix * viewMatrix * vec4(newPos, 1.0);
}