import React, { useRef } from 'react'
import { useGLTF, Text, MeshTransmissionMaterial } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { useControls } from 'leva'

export default function AztecGlass(props) {
  const mesh = useRef()
  const { nodes } = useGLTF('/aztec_block.glb')
  const { viewport } = useThree()

  const fontProps = {
    fontSize: 0.18,
    letterSpacing: 0.25,
    lineHeight: 1,
    font: '/fonts/Foremost-Regular.otf',
    color: 'white',
  }
  const fontProps2 = {
    fontSize: 0.06,
    letterSpacing: 0.25,
    lineHeight: 1,
    font: '/fonts/Foremost-Regular.otf',
    color: 'white',
  }
  const materialProps = useControls({
    thickness: { value: 0.4, min: 0, max: 3, step: 0.05 },
    roughness: { value: 0.05, min: 0, max: 1, step: 0.01 },
    transmission: { value: 1, min: 0, max: 1, step: 0.1 },
    ior: { value: 1.45, min: 0, max: 3, step: 0.1 },
    chromaticAberration: { value: 0.03, min: 0, max: 1 },
    backside: { value: true },
    anisotropicBlur: { value: 0.3, min: 0, max: 3, step: 0.1 },
    distortion: { value: 0.25, min: 0, max: 3, step: 0.1 },
    distortionScale: { value: 0.3, min: 0, max: 3, step: 0.1 },
  })

  useFrame((_, delta) => {
    if (mesh.current) mesh.current.rotation.y += delta * 0.1
    
  })

  return (
    <group {...props} dispose={null} scale={viewport.width / 10}>
      <mesh
        ref={mesh}
        geometry={nodes.AZTEC_BLOCKS_Material001_0.geometry}
        castShadow
        receiveShadow
      >
        <MeshTransmissionMaterial {...materialProps} />
      </mesh>

      <Text position={[0, 0, 1.9]} {...fontProps}>
        ThreeJS Developer
      </Text>
        <Text position={[0, -0.6, 2]} {...fontProps2}>
        ThreeJs, GLSL, GSAP, R3F
      </Text>
    </group>
  )
}

useGLTF.preload('/aztec_block.glb')
