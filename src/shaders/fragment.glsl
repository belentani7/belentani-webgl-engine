uniform float uTime;
uniform vec3 uColorA;
uniform vec3 uColorB;

varying vec2 vUv;
varying vec3 vPosition;
varying float vElevation;

void main() {
  // Gradiente basado en coordenadas y elevacion
  vec3 color = mix(uColorA, uColorB, vUv.y);
  color += vec3(vElevation * 0.5);
  color *= 0.8 + 0.2 * sin(uTime + vPosition.x + vPosition.y);

  gl_FragColor = vec4(color, 0.95);
}
