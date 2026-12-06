// Orbital Rings Fragment Shader — Anillos demográficos con brillo por porcentaje

uniform float uTime;
uniform float uAudioEnergy;
uniform float uMaleOpacity;
uniform float uFemaleOpacity;
uniform vec3 uMaleColor;
uniform vec3 uFemaleColor;

varying vec3 vWorldPos;
varying vec2 vUv;
varying float vRingType;

void main() {
  // Perfil del anillo (sección transversal)
  float ringProfile = 1.0 - abs(vUv.y) * 2.0; // -1 a 1 en vUv.y
  ringProfile = smoothstep(0.0, 1.0, ringProfile);
  ringProfile = ringProfile * ringProfile; // suave
  
  if (ringProfile < 0.01) discard;
  
  // Seleccionar color y opacidad por tipo
  vec3 color = vRingType == 0.0 ? uMaleColor : uFemaleColor;
  float baseOpacity = vRingType == 0.0 ? uMaleOpacity : uFemaleOpacity;
  
  // Modulación angular (sectores brillantes)
  float angle = atan(vWorldPos.z, vWorldPos.x);
  float angularMod = 0.7 + 0.3 * sin(angle * 12.0 + uTime * 0.3);
  color *= angularMod;
  
  // Pulso de audio (sutil)
  float audioPulse = 1.0 + uAudioEnergy * 0.15 * sin(uTime * 4.32 + angle);
  color *= audioPulse;
  
  // Brillo en bordes (Fresnel)
  vec3 viewDir = normalize(vWorldPos - (inverse(viewMatrix) * vec4(0.0, 0.0, 0.0, 1.0)).xyz);
  vec3 normal = normalize(vec3(vWorldPos.x, 0.0, vWorldPos.z)); // normal radial
  float fresnel = pow(1.0 - abs(dot(viewDir, normal)), 2.0);
  color += vec3(1.0) * fresnel * 0.2;
  
  // Alpha
  float alpha = ringProfile * baseOpacity * angularMod;
  
  gl_FragColor = vec4(color, alpha);
}