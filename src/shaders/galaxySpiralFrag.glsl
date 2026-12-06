// Galaxy Spiral Arms Fragment Shader — Colorido por familia, brillo por densidad

uniform float uTime;
uniform float uAudioEnergy;
uniform vec3 uColorA;
uniform vec3 uColorB;
uniform vec3 uColorC;
uniform vec3 uColorD;
uniform vec3 uColorE;
uniform vec3 uColorF;
uniform vec3 uColorG;
uniform vec3 uColorH;
uniform vec3 uColorI;
uniform vec3 uColorJ;
uniform vec3 uColorK;
uniform vec3 uColorL;
uniform vec3 uColorM;
uniform vec3 uColorN;

varying vec2 vUv;
varying vec3 vWorldPos;
varying float vArmIndex;
varying float vRadius;
varying float vDensity;

// Paleta de 14 familias (matching ARTISTIC_FAMILIES)
vec3 getFamilyColor(float armIndex) {
  vec3 colors[14];
  colors[0]  = vec3(1.00, 0.18, 0.33); // Rio's Thick Gun - rojo pasión
  colors[1]  = vec3(0.74, 0.07, 1.00); // Judas - magenta místico
  colors[2]  = vec3(0.00, 1.00, 0.62); // Mon Amour - ciano vida
  colors[3]  = vec3(1.00, 0.84, 0.00); // La Deuda - oro
  colors[4]  = vec3(1.00, 0.62, 0.00); // Cat L'home - naranja catalán
  colors[5]  = vec3(1.00, 0.27, 0.00); // Heart Breaking - rojo anaranjado
  colors[6]  = vec3(0.00, 1.00, 1.00); // Let me lift your energy - ciano brillante
  colors[7]  = vec3(0.12, 0.25, 0.69); // Midnight Storyteller - azul medianoche
  colors[8]  = vec3(0.55, 0.00, 0.00); // Pega o Ladrão - rojo oscuro
  colors[9]  = vec3(0.86, 0.08, 0.24); // O Homem Escarlate - carmesí
  colors[10] = vec3(0.50, 0.00, 0.50); // Narrativa/Performance - púrpura
  colors[11] = vec3(0.27, 0.51, 0.71); // Covers - acero azulado
  colors[12] = vec3(1.00, 0.84, 0.00); // Espiritual - dorado
  colors[13] = vec3(0.40, 0.40, 0.40); // fallback
  
  int idx = int(mod(armIndex, 14.0));
  return colors[idx];
}

// Brillo de estrella individual
float starGlow(vec2 uv, float intensity) {
  float d = length(uv - 0.5);
  return intensity * smoothstep(0.5, 0.0, d) * smoothstep(0.5, 0.0, d);
}

void main() {
  vec3 baseColor = getFamilyColor(vArmIndex);
  
  // Color base mezclado con densidad
  vec3 color = mix(vec3(0.05), baseColor, vDensity * 0.8 + 0.2);
  
  // Gradiente radial (núcleo más brillante)
  float coreGlow = smoothstep(1.0, 0.0, vRadius) * vDensity;
  color += baseColor * coreGlow * 0.6;
  
  // Pulso de audio en el brillo
  float audioPulse = 1.0 + uAudioEnergy * 0.4 * sin(uTime * 4.32 + vWorldPos.x * 2.0);
  color *= audioPulse;
  
  // Estrella puntual en centro de partícula (para instanced rendering)
  float star = starGlow(vUv, vDensity * 2.0);
  color += vec3(1.0) * star * 0.8;
  
  // Polvo interestelar (ruido sutil)
  float dust = sin(vWorldPos.x * 10.0 + uTime * 0.1) * sin(vWorldPos.z * 10.0 + uTime * 0.1) * 0.02;
  color += vec3(dust);
  
  // Lente gravitacional sutil cerca del centro
  float lensing = smoothstep(0.5, 0.0, vRadius) * 0.1;
  color = mix(color, color * 1.2, lensing);
  
  // Alpha basado en densidad y altura
  float alpha = vDensity * 0.9 + 0.1;
  alpha *= smoothstep(0.15, 0.0, abs(vWorldPos.y) / 0.1);
  
  gl_FragColor = vec4(color, alpha);
}