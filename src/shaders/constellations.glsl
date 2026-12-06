// Constellations Shader — Constelaciones de personajes narrativos
// Líneas conectando estrellas (tracks) que forman figuras míticas

uniform float uTime;
uniform float uAudioEnergy;
uniform float uConnectionDistance;
uniform vec3 uConstellationColor;
uniform float uGlowIntensity;
uniform int uConstellationId;
uniform sampler2D uStarPositions; // textura con posiciones de estrellas

attribute vec3 instanceStartPos;
attribute vec3 instanceEndPos;
attribute float instanceConstellationId;
attribute float instanceConnectionStrength;

varying vec3 vWorldPos;
varying float vConnectionStrength;
varying float vConstellationId;
varying vec2 vUv;

void main() {
  vUv = uv;
  vWorldPos = instanceStartPos;
  vConnectionStrength = instanceConnectionStrength;
  vConstellationId = instanceConstellationId;
  
  // Solo renderizar si coincide con la constelación activa
  if (vConstellationId != float(uConstellationId)) {
    gl_Position = vec4(0.0, 0.0, -100.0, 0.0); // fuera de pantalla
    return;
  }
  
  // Animación de línea: dibujar progresivamente
  float drawProgress = fract(uTime * 0.1 + vConstellationId * 0.5);
  float lineLength = length(instanceEndPos - instanceStartPos);
  
  // Posición a lo largo de la línea
  float t = vUv.x; // 0 a 1 a lo largo de la línea
  vec3 pos = mix(instanceStartPos, instanceEndPos, t);
  
  // Solo dibujar hasta el progreso actual
  if (t > drawProgress) {
    gl_Position = vec4(0.0, 0.0, -100.0, 0.0);
    return;
  }
  
  // Grosor variable
  float thickness = 0.02 * vConnectionStrength * (1.0 + 0.5 * sin(uTime * 2.0 + vConstellationId));
  
  // Billboarding perpendicular a cámara
  vec3 cameraPos = (inverse(viewMatrix) * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
  vec3 toCamera = normalize(cameraPos - pos);
  vec3 lineDir = normalize(instanceEndPos - instanceStartPos);
  vec3 right = normalize(cross(lineDir, toCamera));
  
  vec3 offset = right * thickness * (vUv.y - 0.5) * 2.0;
  vec3 finalPos = pos + offset;
  
  // Pulso de audio
  float audioPulse = 1.0 + uAudioEnergy * 0.3 * sin(uTime * 4.32 + vConstellationId);
  finalPos += normalize(finalPos) * audioPulse * 0.01;
  
  gl_Position = projectionMatrix * viewMatrix * vec4(finalPos, 1.0);
}