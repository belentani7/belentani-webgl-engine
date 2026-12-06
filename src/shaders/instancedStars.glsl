// Instanced Stars Shader — Estrellas/planetas individuales (tracks)
// Renderizado instanced para miles de estrellas con datos por instancia

uniform float uTime;
uniform float uSpeed;
uniform float uAudioEnergy;
uniform float uGalaxyTime;
uniform vec3 uGalaxyCenter;
uniform sampler2D uTrackDataTexture; // RGBA: size, color, family, completion

// Atributos de instancia (en geometry)
attribute vec3 instancePosition;    // posición en brazo espiral
attribute float instanceSize;       // tamaño basado en watch time
attribute vec3 instanceColor;       // color de familia
attribute float instanceCompletion; // completion rate 0-1
attribute float instanceViews;      // vistas (log scale)
attribute float instanceDuration;   // duración en segundos
attribute float instanceArmIndex;   // índice de brazo/familia
attribute float instanceTrackId;    // ID único para picking

varying vec3 vWorldPos;
varying vec3 vColor;
varying float vSize;
varying float vCompletion;
varying float vViews;
varying float vDuration;
varying float vArmIndex;
varying float vTrackId;
varying vec2 vUv;

// Simplex noise para twinkle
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
    v += a * snoise(p + vec3(time * 0.01, time * 0.02, time * 0.015));
    p *= 2.0;
    a *= 0.5;
  }
  return v;
}

// Órbita alrededor del centro galáctico
vec3 orbitalMotion(vec3 pos, float armIndex, float time, float speed) {
  vec3 toCenter = uGalaxyCenter - pos;
  float dist = length(toCenter);
  if (dist < 0.1) return pos;
  
  // Velocidad orbital kepleriana simplificada
  float orbitalSpeed = speed * 0.5 / sqrt(dist) * (1.0 + armIndex * 0.1);
  float angle = orbitalSpeed * time;
  
  // Rotar alrededor del eje Y
  float ca = cos(angle);
  float sa = sin(angle);
  vec3 rotated = vec3(
    ca * pos.x + sa * pos.z,
    pos.y,
    -sa * pos.x + ca * pos.z
  );
  
  // Perturbación por ondas de densidad
  float wave = sin(dist * 5.0 - time * speed * 2.0 + armIndex) * 0.02;
  rotated += normalize(rotated - uGalaxyCenter) * wave;
  
  return rotated;
}

void main() {
  vUv = uv;
  vWorldPos = instancePosition;
  vColor = instanceColor;
  vSize = instanceSize;
  vCompletion = instanceCompletion;
  vViews = instanceViews;
  vDuration = instanceDuration;
  vArmIndex = instanceArmIndex;
  vTrackId = instanceTrackId;
  
  // Movimiento orbital
  vec3 orbitedPos = orbitalMotion(instancePosition, instanceArmIndex, uGalaxyTime, uSpeed);
  
  // Twinkle (parpadeo estelar)
  float twinkle = 1.0 + 0.15 * sin(uTime * 10.0 + instanceTrackId * 12.345) *
                      sin(uTime * 7.0 + instanceTrackId * 23.456);
  
  // Pulso de audio
  float audioPulse = 1.0 + uAudioEnergy * 0.3 * sin(uTime * 4.32 + instanceTrackId);
  
  // Tamaño final
  float finalSize = vSize * twinkle * audioPulse * (0.8 + vCompletion * 0.4);
  
  // Billboarding: expandir quad hacia la cámara
  vec3 cameraPos = (inverse(viewMatrix) * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
  vec3 toCamera = normalize(cameraPos - orbitedPos);
  
  // Crear quad orientado a cámara
  vec3 up = vec3(0.0, 1.0, 0.0);
  vec3 right = normalize(cross(up, toCamera));
  up = cross(toCamera, right);
  
  vec3 offset = (position.xy.x * right + position.xy.y * up) * finalSize;
  vec3 finalPos = orbitedPos + offset;
  
  gl_Position = projectionMatrix * viewMatrix * vec4(finalPos, 1.0);
  
  // Point size para picking (si se usa como puntos)
  gl_PointSize = finalSize * 100.0;
}