// Chromatic Aberration Fragment Shader — Separación RGB radial

uniform sampler2D uScene;
uniform float uOffset;
uniform vec2 uCenter;

varying vec2 vUv;

void main() {
  vec2 dist = vUv - uCenter;
  float r = length(dist);
  
  // Offset radial proporcional a distancia del centro
  float offset = uOffset * r * 2.0;
  
  vec2 dir = normalize(dist);
  vec2 offsetVec = dir * offset;
  
  // Samplear canales por separado
  float rChannel = texture2D(uScene, vUv + offsetVec).r;
  float gChannel = texture2D(uScene, vUv).g;
  float bChannel = texture2D(uScene, vUv - offsetVec).b;
  
  gl_FragColor = vec4(rChannel, gChannel, bChannel, 1.0);
}