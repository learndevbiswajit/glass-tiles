import * as THREE from "three"

export const LavaMaterial = new THREE.ShaderMaterial({
  uniforms: {
    uTime: { value: 0 },
    uIntensity: { value: 0 }, // cursor influence
    uColorHot: { value: new THREE.Color("#ff4d00") },
    uColorDark: { value: new THREE.Color("#3a0500") },
  },
  vertexShader: `
    varying vec2 vUv;
    varying vec3 vPos;

    void main() {
      vUv = uv;
      vPos = position;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
   varying vec2 vUv;

uniform float uTime;
uniform float uIntensity;
uniform vec3 uColorHot;
uniform vec3 uColorDark;

// hash noise
float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);

  float a = hash(i);
  float b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0));
  float d = hash(i + vec2(1.0, 1.0));

  vec2 u = f * f * (3.0 - 2.0 * f);

  return mix(a, b, u.x) +
         (c - a) * u.y * (1.0 - u.x) +
         (d - b) * u.x * u.y;
}

void main() {
  vec2 uv = vUv * 6.0;
  float t = uTime * 0.6;

  float n =
    noise(uv + t) +
    noise(uv * 2.0 - t * 1.5) * 0.5;

  n = smoothstep(0.3, 1.0, n);

  // 🔥 fire core boost
  float heat = n * uIntensity * 2.0;

  vec3 lava = mix(uColorDark, uColorHot, heat);

  // extra punch
  lava *= (1.5 + heat);

  gl_FragColor = vec4(lava, 1.0);
}

  `,
})
