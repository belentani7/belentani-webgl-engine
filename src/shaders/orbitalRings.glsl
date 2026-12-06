// Orbital Rings Shader — Anillos demográficos (hombre/mujer)
// Anillos concéntricos alrededor de la galaxia representando distribución de audiencia

uniform float uTime;
uniform float uAudioEnergy;
uniform float uMaleRadius;
uniform float uMaleThickness;
uniform float uMaleOpacity;
uniform vec3 uMaleColor;
uniform float uFemaleRadius;
uniform float uFemaleThickness;
uniform float uFemaleOpacity;
uniform vec3 uFemaleColor;
uniform vec3 uGalaxyCenter;

varying vec3 vWorldPos;
varying vec2 vUv;
varying float vRingType; // 0 = male, 1 = female

void main() {
  vUv = uv;
  
  // Generar geometría de anillo en vertex shader
  // vUv.x = ángulo (0-1), vUv.y = radio relativo (-0.5 a 0.5)
  
  float ringType = vUv.y > 0.0 ? 1.0 : 0.0; // simplified
  vRingType = ringType;
  
  float radius = ringType == 0.0 ? uMaleRadius : uFemaleRadius;
  float thickness = ringType == 0.0 ? uMaleThickness : uFemaleThickness;
  
  // Posición en el anillo
  float angle = vUv.x * 6.28318530718;
  float ringU = vUv.y * 2.0; // -1 a 1
  
  vec3 pos = uGalaxyCenter + vec3(
    cos(angle) * (radius + ringU * thickness),
    ringU * thickness * 0.1, // ligero grosor vertical
    sin(angle) * (radius + ringU * thickness)
  );
  
  // Ondulación del anillo
  float wave = sin(angle * 8.0 + uTime * 0.5) * thickness * 0.2;
  pos.y += wave;
  
  // Rotación orbital lenta
  float orbitalAngle = uTime * 0.02;
  float ca = cos(orbitalAngle);
  float sa = sin(orbitalAngle);
  pos = vec3(
    ca * pos.x + sa * pos.z,
    pos.y,
    -sa * pos.x + ca * pos.z
  );
  
  vWorldPos = pos;
  
  // Pulso de audio
  float audioPulse = 1.0 + uAudioEnergy * 0.1 * sin(uTime * 4.32);
  vWorldPos *= audioPulse;
  
  gl_Position = projectionMatrix * viewMatrix * vec4(vWorldPos, 1.0);
}