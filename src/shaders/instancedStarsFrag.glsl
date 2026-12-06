// Instanced Stars Fragment Shader — Estrellas con corona, color de familia, datos visuales

uniform float uTime;
uniform float uAudioEnergy;
uniform vec3 uCameraPos;
uniform bool uHighlightTrack;     // para hover/selección
uniform float uHighlightTrackId;  // ID del track destacado

varying vec3 vWorldPos;
varying vec3 vColor;
varying float vSize;
varying float vCompletion;
varying float vViews;
varying float vDuration;
varying float vArmIndex;
varying float vTrackId;
varying vec2 vUv;

// Perfil de estrella (gaussiano suave)
float starProfile(vec2 uv) {
  vec2 center = uv - 0.5;
  float r = length(center);
  return smoothstep(0.5, 0.0, r);
}

// Corona estelar (lente/bloom)
float starCorona(vec2 uv, float size) {
  vec2 center = uv - 0.5;
  float r = length(center);
  return smoothstep(0.5, 0.45, r) * 0.3 / max(size, 0.01);
}

// Difracción (picos de estrella)
float starDiffraction(vec2 uv, float rotation) {
  vec2 center = uv - 0.5;
  float angle = atan(center.y, center.x) + rotation;
  float r = length(center);
  
  // 4 picos principales
  float spikes = 0.0;
  for (int i = 0; i < 4; i++) {
    float spikeAngle = float(i) * 1.5708 + rotation;
    float diff = abs(angle - spikeAngle);
    diff = min(diff, 6.28318 - diff);
    spikes += smoothstep(0.02, 0.0, diff) * (1.0 - r) * 0.1;
  }
  return spikes;
}

void main() {
  // Perfil base
  float profile = starProfile(vUv);
  
  if (profile < 0.01) discard;
  
  // Color base de familia
  vec3 color = vColor;
  
  // Brillo por completion rate (más completado = más brillante)
  float completionGlow = 0.5 + vCompletion * 1.0;
  color *= completionGlow;
  
  // Temperatura de color por duración (tracks largos = más rojos/fríos)
  float temp = clamp(vDuration / 400.0, 0.0, 1.0);
  vec3 thermalColor = mix(vec3(1.0, 0.8, 0.4), vec3(0.6, 0.8, 1.0), temp);
  color *= thermalColor;
  
  // Tamaño aparente afecta brillo
  float sizeFactor = 1.0 + vSize * 2.0;
  color *= sizeFactor;
  
  // Corona
  float corona = starCorona(vUv, vSize);
  color += vColor * corona * 2.0;
  
  // Difracción (picos)
  float diffraction = starDiffraction(vUv, uTime * 0.1);
  color += vec3(1.0) * diffraction;
  
  // Twinkle temporal
  float twinkle = 0.8 + 0.2 * sin(uTime * 8.0 + vTrackId * 12.345);
  color *= twinkle;
  
  // Pulso de audio (432 Hz)
  float audioPulse = 1.0 + uAudioEnergy * 0.4 * sin(uTime * 4.32 + vTrackId);
  color *= audioPulse;
  
  // Highlight si es track seleccionado
  if (uHighlightTrack && abs(vTrackId - uHighlightTrackId) < 0.5) {
    color = mix(color, vec3(1.0, 1.0, 0.0), 0.6); // amarillo highlight
    // Anillo de selección
    float ring = smoothstep(0.55, 0.5, length(vUv - 0.5));
    color += vec3(1.0, 1.0, 0.0) * ring * 0.5;
  }
  
  // Gamma correction aproximado
  color = pow(color, vec3(0.9));
  
  // Alpha con perfil suave
  float alpha = profile * 0.95;
  
  gl_FragColor = vec4(color, alpha);
}