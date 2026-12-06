// Volumetric Nebula Fragment Shader — Ray marching para nebulosas

uniform float uTime;
uniform float uAudioEnergy;
uniform vec3 uNebulaColor;
uniform vec3 uNebulaColorSecondary;
uniform vec3 uNebulaCenter;
uniform float uNebulaRadius;
uniform float uNebulaDensity;
uniform int uNebulaType;
uniform vec3 uCameraPos;

varying vec3 vWorldPos;
varying vec3 vRayDir;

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
  for (int i = 0; i < 5; i++) {
    v += a * snoise(p + vec3(time * 0.01, time * 0.02, time * 0.015));
    p *= 2.0;
    a *= 0.5;
  }
  return v;
}

float nebulaDensity(vec3 pos, float time, float radius, float density) {
  vec3 localPos = pos - uNebulaCenter;
  float dist = length(localPos);
  
  if (dist > radius) return 0.0;
  
  float normDist = dist / radius;
  float falloff = smoothstep(1.0, 0.2, normDist);
  
  float noise = fbm(localPos * 2.0 / radius, time);
  
  float shape = 1.0;
  if (uNebulaType == 0) {
    shape = 1.0 + 0.3 * sin(localPos.y * 5.0) * cos(localPos.x * 3.0);
  } else if (uNebulaType == 1) {
    shape = 1.0 + 0.4 * sin(dist * 20.0) * exp(-dist * 2.0);
  } else {
    shape = 1.0 + 0.5 * abs(noise);
  }
  
  return falloff * noise * density * shape * 0.5;
}

void main() {
  vec3 ro = uCameraPos;
  vec3 rd = vRayDir;
  
  // Intersección esfera
  vec3 oc = ro - uNebulaCenter;
  float b = dot(oc, rd);
  float c = dot(oc, oc) - uNebulaRadius * uNebulaRadius;
  float disc = b * b - c;
  
  if (disc < 0.0) {
    gl_FragColor = vec4(0.0);
    return;
  }
  
  float tEnter = -b - sqrt(disc);
  float tExit = -b + sqrt(disc);
  tEnter = max(tEnter, 0.0);
  
  if (tEnter >= tExit) {
    gl_FragColor = vec4(0.0);
    return;
  }
  
  // Ray marching
  vec3 color = vec3(0.0);
  float transmittance = 1.0;
  float maxDist = tExit - tEnter;
  int steps = 48;
  float stepSize = maxDist / float(steps);
  
  // Pulso de audio afecta densidad
  float audioMod = 1.0 + uAudioEnergy * 0.3 * sin(uTime * 4.32);
  
  for (int i = 0; i < 48; i++) {
    float t = tEnter + float(i) * stepSize;
    vec3 pos = ro + rd * t;
    
    float dens = nebulaDensity(pos, uTime, uNebulaRadius, uNebulaDensity) * audioMod;
    if (dens > 0.001) {
      float normDist = length(pos - uNebulaCenter) / uNebulaRadius;
      vec3 localColor = mix(uNebulaColor, uNebulaColorSecondary, normDist);
      
      // Emisión con temperatura
      float temp = 1.0 - normDist;
      vec3 thermal = mix(vec3(1.0, 0.4, 0.1), vec3(0.5, 0.8, 1.0), temp);
      localColor *= thermal;
      
      float emission = dens * (1.0 - normDist * 0.3) * stepSize;
      color += localColor * emission * transmittance;
      transmittance *= exp(-dens * stepSize * 3.0);
      
      if (transmittance < 0.01) break;
    }
  }
  
  // Brillo aditivo
  color = color * (1.0 + uAudioEnergy * 0.2);
  
  // Alpha basado en densidad integrada
  float alpha = 1.0 - transmittance;
  alpha = min(alpha * 1.5, 0.8);
  
  gl_FragColor = vec4(color, alpha);
}