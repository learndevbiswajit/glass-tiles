import * as THREE from 'three'
import { RigidBody, Physics } from '@react-three/rapier'
import { useFrame, useThree } from '@react-three/fiber'
import { MeshTransmissionMaterial } from '@react-three/drei'
import { useRef } from 'react'
import { useControls } from 'leva'

/* ------------------ Balloon ------------------ */

function Balloon({ index, bodies, materialProps }) {
  return (
    <RigidBody
      ref={(el) => (bodies.current[index] = el)}
      colliders="ball"

      // 🔹 physics feel
      mass={0.1}
      linearDamping={0.25}
      angularDamping={0.25}
      restitution={0.05}
      friction={0.9}

      enabledTranslations={[true, true, false]}
      enabledRotations={[false, false, false]}

      position={[
        (Math.random() - 0.5) * 1.2,
        (Math.random() - 0.5) * 1.2,
        0,
      ]}
    >
      <mesh castShadow receiveShadow>
        <sphereGeometry args={[0.12, 64, 64]} />

        {/* 🔮 Glass Material */}
        <MeshTransmissionMaterial
          {...materialProps}
          toneMapped={false}
        />
      </mesh>
    </RigidBody>
  )
}

/* ------------------ Cursor Attractor ------------------ */

export default function CursorAttractor({
  count = 50,
  followStrength = 0.04,
  maxForce = 0.01,
}) {
  const bodies = useRef([])
  const { pointer, viewport } = useThree()

  const cursor = new THREE.Vector3()
  const tmp = new THREE.Vector3()

  /* 🔮 Glass Controls (Aztec style) */
  const materialProps = useControls('Glass Material', {
    thickness: { value: 0.4, min: 0, max: 3, step: 0.05 },
    roughness: { value: 0.05, min: 0, max: 1, step: 0.01 },
    transmission: { value: 1, min: 0, max: 1, step: 0.1 },
    ior: { value: 1.45, min: 1, max: 3, step: 0.05 },
    chromaticAberration: { value: 0.03, min: 0, max: 1 },
    backside: true,
    anisotropicBlur: { value: 0.3, min: 0, max: 3, step: 0.1 },
    distortion: { value: 0.25, min: 0, max: 3, step: 0.1 },
    distortionScale: { value: 0.3, min: 0, max: 3, step: 0.1 },
  })

  useFrame(() => {
    cursor.set(
      pointer.x * viewport.width * 0.5,
      pointer.y * viewport.height * 0.5,
      0
    )

    bodies.current.forEach((body) => {
      if (!body) return

      const t = body.translation()
      tmp.set(t.x, t.y, t.z)

      const dir = cursor.clone().sub(tmp)
      const force = dir.multiplyScalar(followStrength)
      force.clampLength(0, maxForce)

      body.applyImpulse(force, true)
    })
  })

  return (
    <Physics gravity={[0, 0, 0]}>
      {Array.from({ length: count }).map((_, i) => (
        <Balloon
          key={i}
          index={i}
          bodies={bodies}
          materialProps={materialProps}
        />
      ))}
    </Physics>
  )
}
