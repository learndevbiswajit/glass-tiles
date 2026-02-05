import React, { useRef } from 'react'
import { useGLTF, Text, MeshTransmissionMaterial } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { useControls } from 'leva'

export default function MedusaGlassWithText(props) {
  const mesh = useRef()
  const { nodes } = useGLTF('/stone_medusa_shape.glb')
  const { viewport } = useThree()

  const fontProps = {
    fontSize: 0.8,
    letterSpacing: 0.2,
    lineHeight: 1,
    font: '/fonts/Foremost-Regular.otf',
  }

  const materialProps = useControls({
    thickness: { value: 0.5, min: 0, max: 3, step: 0.05 },
    roughness: { value: 0.08, min: 0, max: 1, step: 0.01 },
    transmission: { value: 1, min: 0, max: 1, step: 0.1 },
    ior: { value: 1.55, min: 0, max: 3, step: 0.1 },
    chromaticAberration: { value: 0.04, min: 0, max: 1 },
    backside: { value: true },
    anisotropicBlur: { value: 0.4, min: 0, max: 3, step: 0.1 },
    distortion: { value: 0.3, min: 0, max: 3, step: 0.1 },
    distortionScale: { value: 0.35, min: 0, max: 3, step: 0.1 },
  })

  useFrame((_, delta) => {
    if (mesh.current) mesh.current.rotation.y += delta * 0.25
  })

  return (
    <group {...props} dispose={null} scale={viewport.width / 7}>
      <mesh
        ref={mesh}
        geometry={nodes.Object_2.geometry}
        rotation={[-Math.PI / 2, 0, 0]}
        castShadow
        receiveShadow
      >
        <MeshTransmissionMaterial {...materialProps} />
      </mesh>

      <Text position={[0, -1.4, -2.5]} {...fontProps}>
        MEDUSA
      </Text>
    </group>
  )
}

useGLTF.preload('/stone_medusa_shape.glb')
