import * as THREE from 'three'
import { extend, useFrame } from '@react-three/fiber'
import { shaderMaterial } from '@react-three/drei'
import { useRef } from 'react'

/* =======================
   Shader Material
======================= */

const PerforatedMaterial = shaderMaterial(
  {
    uTime: 0,
    uHoleSize: 0.35,     // radius of hole (0–0.5)
    uDensity: 12.0,      // number of holes
    uThickness: 0.06,
    uColor: new THREE.Color('#d9d9d9')
  },

  /* -------- Vertex -------- */
  `
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vPosition;

  void main() {
    vUv = uv;
    vNormal = normal;
    vPosition = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
  `,

  /* -------- Fragment -------- */
  `
 uniform float uHoleSize;
uniform float uDensity;
uniform vec3 uColor;

varying vec3 vNormal;
varying vec3 vPosition;

void main() {

  // Normalize sphere direction
  vec3 n = normalize(vNormal);

  // Create pseudo-3D grid on sphere
  vec3 cell = fract(n * uDensity) - 0.5;

  // Circular distance (true round)
  float dist = length(cell.xy);

  // Hole mask
  float hole = step(dist, uHoleSize);

  // DISCARD INSIDE CIRCLE = HOLE
  if (hole > 0.5) discard;

  // Simple lighting
  float light = dot(n, normalize(vec3(0.4, 0.6, 1.0)));
  light = clamp(light, 0.3, 1.0);

  gl_FragColor = vec4(uColor * light, 1.0);
}

  `
)

extend({ PerforatedMaterial })

/* =======================
   React Component
======================= */

export function PerforatedSphere({
  radius = 1,
  holeSize = 0.33,
  density = 14,
  thickness = 0.06
}) {
  const mat = useRef()

  useFrame((state) => {
    if (mat.current) {
      mat.current.uTime = state.clock.elapsedTime
    }
  })

  return (
    <mesh>
      <sphereGeometry args={[radius, 128, 128]} />
      <perforatedMaterial
        ref={mat}
        side={THREE.DoubleSide}
        uHoleSize={holeSize}
        uDensity={density}
        uThickness={thickness}
      />
    </mesh>
  )
}
