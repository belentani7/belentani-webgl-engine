// Bloom Fragment Shader — Extract bright areas + Gaussian blur (separable)

uniform sampler2D uScene;
uniform float uThreshold;
uniform float uStrength;
uniform float uRadius;
uniform bool uHorizontal; // true = horizontal pass, false = vertical

varying vec2 vUv;

void main() {
  vec4 color = texture2D(uScene, vUv);
  
  // Extraer áreas brillantes (threshold)
  float luminance = dot(color.rgb, vec3(0.2126, 0.7152, 0.0722));
  vec3 bright = color.rgb * step(uThreshold, luminance);
  
  if (uHorizontal) {
    // Blur horizontal
    vec2 texelSize = 1.0 / vec2(textureSize(uScene, 0));
    vec3 sum = bright * 0.2270270270;
    sum += texture2D(uScene, vUv + vec2(-4.0 * texelSize.x, 0.0)).rgb * 0.1945945946;
    sum += texture2D(uScene, vUv + vec2(-3.0 * texelSize.x, 0.0)).rgb * 0.1216216216;
    sum += texture2D(uScene, vUv + vec2(-2.0 * texelSize.x, 0.0)).rgb * 0.0540540541;
    sum += texture2D(uScene, vUv + vec2(-1.0 * texelSize.x, 0.0)).rgb * 0.0162162162;
    sum += texture2D(uScene, vUv + vec2(1.0 * texelSize.x, 0.0)).rgb * 0.0162162162;
    sum += texture2D(uScene, vUv + vec2(2.0 * texelSize.x, 0.0)).rgb * 0.0540540541;
    sum += texture2D(uScene, vUv + vec2(3.0 * texelSize.x, 0.0)).rgb * 0.1216216216;
    sum += texture2D(uScene, vUv + vec2(4.0 * texelSize.x, 0.0)).rgb * 0.1945945946;
    gl_FragColor = vec4(sum * uStrength, 1.0);
  } else {
    // Blur vertical
    vec2 texelSize = 1.0 / vec2(textureSize(uScene, 0));
    vec3 sum = bright * 0.2270270270;
    sum += texture2D(uScene, vUv + vec2(0.0, -4.0 * texelSize.y)).rgb * 0.1945945946;
    sum += texture2D(uScene, vUv + vec2(0.0, -3.0 * texelSize.y)).rgb * 0.1216216216;
    sum += texture2D(uScene, vUv + vec2(0.0, -2.0 * texelSize.y)).rgb * 0.0540540541;
    sum += texture2D(uScene, vUv + vec2(0.0, -1.0 * texelSize.y)).rgb * 0.0162162162;
    sum += texture2D(uScene, vUv + vec2(0.0, 1.0 * texelSize.y)).rgb * 0.0162162162;
    sum += texture2D(uScene, vUv + vec2(0.0, 2.0 * texelSize.y)).rgb * 0.0540540541;
    sum += texture2D(uScene, vUv + vec2(0.0, 3.0 * texelSize.y)).rgb * 0.1216216216;
    sum += texture2D(uScene, vUv + vec2(0.0, 4.0 * texelSize.y)).rgb * 0.1945945946;
    gl_FragColor = vec4(sum * uStrength, 1.0);
  }
}