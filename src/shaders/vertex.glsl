uniform float uTime;
uniform float uSpeed;

varying vec2 vUv;
varying vec3 vPosition;
varying float vElevation;

void main() {
  vUv = uv;
  vPosition = position;

  // Displazamiento vertical basado en seno de coordenadas + tiempo
  float wave = sin(position.x * 2.0 + uTime * uSpeed) * cos(position.y * 2.0 + uTime * uSpeed);
  vElevation = wave * 0.15;

  vec3 newPosition = position + normal * vElevation;

  gl_Position = projectionMatrix * modelViewMatrix * vec4(newPosition, 1.0);
}
