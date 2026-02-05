// LavaPlane.jsx
import * as THREE from "three"
import { useRef, useMemo } from "react"
import { useFrame } from "@react-three/fiber"
import { useControls } from "leva"

/* ===================== GLSL ===================== */
const vertexShader = `
  uniform float uTime;
  uniform float uWaveAmp;
  uniform float uWaveFreq;
  varying vec2 vUv;
  varying float vWave;

  void main() {
    vUv = uv;
    vec3 pos = position;

    float wave =
      sin((pos.x + uTime) * uWaveFreq) *
      sin((pos.y + uTime * 0.8) * uWaveFreq);

    pos.z += wave * uWaveAmp;
    vWave = wave;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`

const fragmentShader = `
  uniform float uTime;
  uniform float uNoiseScale;
  uniform float uNoiseSpeed;
  uniform float uGlow;
  uniform vec3 uColorHot;
  uniform vec3 uColorMid;
  uniform vec3 uColorCold;

  varying vec2 vUv;
  varying float vWave;

  // hash
  float hash(vec2 p){
    return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453);
  }

  // smooth noise
  float noise(vec2 p){
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f*f*(3.0-2.0*f);

    return mix(
      mix(hash(i), hash(i + vec2(1.0,0.0)), u.x),
      mix(hash(i + vec2(0.0,1.0)), hash(i + vec2(1.0,1.0)), u.x),
      u.y
    );
  }

  void main(){
    vec2 uv = vUv * uNoiseScale;
    float n = noise(uv + uTime * uNoiseSpeed);
    n += vWave * 0.4;

    float lava = smoothstep(0.2, 0.8, n);

    vec3 color = mix(uColorCold, uColorMid, lava);
    color = mix(color, uColorHot, lava * lava);

    color *= uGlow;

    gl_FragColor = vec4(color, 1.0);
  }
`

/* ===================== COMPONENT ===================== */
export default function LavaPlane() {
  const matRef = useRef()

  const controls = useControls("Lava", {
    waveAmp: { value: 0.6, min: 0, max: 2, step: 0.01 },
    waveFreq: { value: 0.25, min: 0.05, max: 2, step: 0.01 },
    noiseScale: { value: 6, min: 1, max: 20, step: 0.1 },
    noiseSpeed: { value: 0.4, min: 0, max: 2, step: 0.01 },
    glow: { value: 2.2, min: 0, max: 5, step: 0.1 },
    hot: "#ff3b00",
    mid: "#ff8c00",
    cold: "#120000",
  })

  useFrame((_, dt) => {
    if (!matRef.current) return
    matRef.current.uniforms.uTime.value += dt
  })

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uWaveAmp: { value: controls.waveAmp },
          uWaveFreq: { value: controls.waveFreq },
          uNoiseScale: { value: controls.noiseScale },
          uNoiseSpeed: { value: controls.noiseSpeed },
          uGlow: { value: controls.glow },
          uColorHot: { value: new THREE.Color(controls.hot) },
          uColorMid: { value: new THREE.Color(controls.mid) },
          uColorCold: { value: new THREE.Color(controls.cold) },
        },
        vertexShader,
        fragmentShader,
      }),
    []
  )

  // sync leva → uniforms
  useFrame(() => {
    const u = matRef.current.uniforms
    u.uWaveAmp.value = controls.waveAmp
    u.uWaveFreq.value = controls.waveFreq
    u.uNoiseScale.value = controls.noiseScale
    u.uNoiseSpeed.value = controls.noiseSpeed
    u.uGlow.value = controls.glow
    u.uColorHot.value.set(controls.hot)
    u.uColorMid.value.set(controls.mid)
    u.uColorCold.value.set(controls.cold)
  })

  return (
    <mesh >
      <planeGeometry args={[160, 70, 512, 512]} />
      <primitive ref={matRef} object={material} attach="material" />
    </mesh>
  )
}
