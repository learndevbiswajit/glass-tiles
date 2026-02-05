// HollowGlassSphereCentered.jsx
import React, { useRef, useLayoutEffect } from 'react'
import { useGLTF, MeshTransmissionMaterial } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { useControls } from 'leva'
import * as THREE from 'three'

export default function HollowGlassSphere(props) {
  const group = useRef()
  const outer = useRef()
  const inner = useRef()

  const { nodes } = useGLTF('/hollow_sphere.glb')
  const { viewport } = useThree()

  const materialProps = useControls({
    thickness: { value: 0.45, min: 0, max: 3, step: 0.05 },
    roughness: { value: 0.04, min: 0, max: 1, step: 0.01 },
    transmission: { value: 1, min: 0, max: 1, step: 0.1 },
    ior: { value: 1.45, min: 0, max: 3, step: 0.05 },
    chromaticAberration: { value: 0.03, min: 0, max: 1 },
    backside: { value: true },
    anisotropicBlur: { value: 0.25, min: 0, max: 3, step: 0.1 },
    distortion: { value: 0.15, min: 0, max: 3, step: 0.1 },
    distortionScale: { value: 0.25, min: 0, max: 3, step: 0.1 },
  })

  // 🔑 pivot fix: center both geometries so rotation stays perfectly centered
  useLayoutEffect(() => {
    ;[outer.current, inner.current].forEach((m) => {
      if (!m) return
      m.geometry.computeBoundingBox()
      const c = new THREE.Vector3()
      m.geometry.boundingBox.getCenter(c)
      m.geometry.translate(-c.x, -c.y, -c.z)
    })
  }, [])

  // 🔁 own rotation, center stays fixed
  useFrame((_, delta) => {
    if (!group.current) return
    group.current.rotation.y += delta * 0.05
    // group.current.rotation.x += delta * 0.05
  })

  return (
    <group
      ref={group}
      {...props}
      dispose={null}
      scale={viewport.width / 6}
    >
      {/* Outer  shell */}
      <mesh scale={0.4}
        ref={outer}
        castShadow
        receiveShadow
        geometry={nodes.Object_2.geometry}
      >
        <MeshTransmissionMaterial {...materialProps} />
      </mesh>

      {/* Inner shell */}
     
    </group>
  )
}

useGLTF.preload('/hollow_sphere.glb')
