uniform float uTime;
uniform float uSpeed;
uniform float uAudioEnergy;

varying vec2 vUv;
varying vec3 vPosition;
varying float vElevation;

void main() {
  vUv = uv;
  vPosition = position;

  float ondaBase = sin(position.x * 2.0 + uTime * uSpeed) * cos(position.y * 2.0 + uTime * uSpeed);
  float pulso432 = sin(length(position.xy) * 6.0 - uTime * 4.32) * uAudioEnergy * 0.14;
  vElevation = ondaBase * (0.15 + uAudioEnergy * 0.08) + pulso432;

  vec3 newPosition = position + normal * vElevation;

  gl_Position = projectionMatrix * modelViewMatrix * vec4(newPosition, 1.0);
}
