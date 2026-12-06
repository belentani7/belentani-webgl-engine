// Vignette + Film Grain Fragment Shader — Efectos cinematográficos finales

uniform sampler2D uScene;
uniform float uVignetteOffset;
uniform float uVignetteDarkness;
uniform float uGrainStrength;
uniform float uTime;

varying vec2 vUv;

// Hash para ruido pseudo-aleatorio
float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
    f.y
  );
}

void main() {
  vec3 color = texture2D(uScene, vUv).rgb;
  
  // Vignette (vineta)
  vec2 center = vUv - 0.5;
  float dist = length(center) * 1.414; // normalizado a esquina
  float vignette = smoothstep(uVignetteOffset, 1.0, dist);
  vignette = 1.0 - uVignetteDarkness * vignette;
  color *= vignette;
  
  // Film grain (grano de película)
  vec2 grainUv = vUv * vec2(1920.0, 1080.0) / 256.0; // escalar a resolución base
  float grain = noise(grainUv + uTime * 100.0) - 0.5;
  grain = grain * 2.0; // -1 to 1
  color += grain * uGrainStrength * 0.02;
  
  // Ligera respuesta S-curve para look fotográfico
  color = color * (color + 0.02) / (color + 0.3);
  
  // Clamp final
  color = clamp(color, 0.0, 1.0);
  
  gl_FragColor = vec4(color, 1.0);
}