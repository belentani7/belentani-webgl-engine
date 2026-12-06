// Bloom Composite Fragment Shader — Combine scene + bloom + tone mapping

uniform sampler2D uScene;
uniform sampler2D uBloom;
uniform float uExposure;
uniform float uGamma;
uniform int uToneMapping; // 0=none, 1=Reinhard, 2=ACESFilmic, 3=Uncharted2

varying vec2 vUv;

vec3 reinhard(vec3 color) {
  return color / (color + vec3(1.0));
}

vec3 acesFilmic(vec3 x) {
  float a = 2.51;
  float b = 0.03;
  float c = 2.43;
  float d = 0.59;
  float e = 0.14;
  return clamp((x * (a * x + b)) / (x * (c * x + d) + e), 0.0, 1.0);
}

vec3 uncharted2(vec3 x) {
  float A = 0.15;
  float B = 0.50;
  float C = 0.10;
  float D = 0.20;
  float E = 0.02;
  float F = 0.30;
  return ((x * (A * x + C * B) + D * E) / (x * (A * x + B) + D * F)) - E / F;
}

void main() {
  vec3 scene = texture2D(uScene, vUv).rgb;
  vec3 bloom = texture2D(uBloom, vUv).rgb;
  
  // Combinar
  vec3 color = scene + bloom;
  
  // Exposure
  color *= uExposure;
  
  // Tone mapping
  if (uToneMapping == 1) {
    color = reinhard(color);
  } else if (uToneMapping == 2) {
    color = acesFilmic(color);
  } else if (uToneMapping == 3) {
    color = uncharted2(color);
  }
  
  // Gamma
  color = pow(color, vec3(1.0 / uGamma));
  
  gl_FragColor = vec4(color, 1.0);
}