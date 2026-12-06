// Particle Flows Fragment Shader — Estelas de cometa brillantes

uniform float uTime;
uniform float uAudioEnergy;

varying vec3 vWorldPos;
varying vec3 vColor;
varying float vProgress;
varying float vSourceId;
varying float vParticleId;
varying vec2 vUv;

void main() {
  // Forma de cometa: cabeza brillante + estela
  float head = smoothstep(0.5, 0.0, length(vUv - vec2(0.5, 0.5)) * 2.0);
  
  // Estela direccional
  float trail = smoothstep(0.5, 0.0, abs(vUv.y - 0.5) * 2.0) * 
                smoothstep(0.0, 0.5, vUv.x);
  
  float profile = max(head, trail * 0.3);
  
  if (profile < 0.01) discard;
  
  // Color de la fuente de tráfico
  vec3 color = vColor;
  
  // Brillo máximo en la cabeza
  float headGlow = smoothstep(0.5, 0.45, length(vUv - vec2(0.5, 0.5)) * 2.0);
  color += vec3(1.0) * headGlow * 0.5;
  
  // Fade a lo largo del progreso (brilla al llegar al destino)
  float arrivalGlow = smoothstep(0.8, 1.0, vProgress);
  color = mix(color, vec3(1.0, 1.0, 0.5), arrivalGlow * 0.5);
  
  // Pulso de audio
  float audioPulse = 1.0 + uAudioEnergy * 0.3 * sin(uTime * 4.32 + vParticleId);
  color *= audioPulse;
  
  // Alpha
  float alpha = profile * (0.5 + arrivalGlow * 0.5);
  
  gl_FragColor = vec4(color, alpha);
}