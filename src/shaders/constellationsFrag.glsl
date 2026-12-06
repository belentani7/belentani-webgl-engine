// Constellations Fragment Shader — Líneas brillantes míticas

uniform float uTime;
uniform float uAudioEnergy;
uniform vec3 uConstellationColor;
uniform float uGlowIntensity;

varying vec3 vWorldPos;
varying float vConnectionStrength;
varying float vConstellationId;
varying vec2 vUv;

void main() {
  // Perfil de línea (suave en bordes)
  float profile = smoothstep(0.5, 0.0, abs(vUv.y - 0.5) * 2.0);
  
  if (profile < 0.01) discard;
  
  // Color base de la constelación
  vec3 color = uConstellationColor;
  
  // Brillo por fuerza de conexión
  color *= vConnectionStrength * uGlowIntensity;
  
  // Efecto "línea de energía" - pulsante
  float energyPulse = 0.5 + 0.5 * sin(vUv.x * 20.0 + uTime * 3.0);
  color *= 0.5 + energyPulse * 0.5;
  
  // Pulso de audio global
  float audioPulse = 1.0 + uAudioEnergy * 0.4 * sin(uTime * 4.32);
  color *= audioPulse;
  
  // Gradiente a lo largo de la línea (más brillante en el centro)
  float centerGlow = 1.0 - abs(vUv.x - 0.5) * 2.0;
  color *= 0.7 + centerGlow * 0.3;
  
  // Alpha
  float alpha = profile * vConnectionStrength * 0.8;
  
  gl_FragColor = vec4(color, alpha);
}