import React, { useRef } from "react"
import { useGLTF,Text, MeshTransmissionMaterial } from "@react-three/drei"
import { useFrame, useThree } from "@react-three/fiber"
import { useControls } from "leva"

export default function DimondStone(props) {
  const mesh = useRef()
  const { nodes } = useGLTF("/diamond.glb")
  const { viewport } = useThree()

    const fontProps = {
    fontSize: 1.5,
    letterSpacing: 0.25,
    lineHeight: 1,
    font: '/fonts/Foremost-Regular.otf',
  }
  
  // 🔹 SAME controls as AztecGlass
  const materialProps = useControls("Diamond Glass", {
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
    if (mesh.current) {
  
      mesh.current.rotation.z += delta * 0.15
    }
  })

  return (
    <group {...props} dispose={null} scale={viewport.width / 6}>
      <mesh
        ref={mesh}
        geometry={nodes.Cylinder_diamond_0.geometry}   
        rotation={[-Math.PI / 2, 0, 0]}
        castShadow
        receiveShadow
      >
        <MeshTransmissionMaterial
          {...materialProps}
          transparent
          attenuationDistance={0.4}
          attenuationColor="#ffffff"
        />
      </mesh>

       <Text position={[0, 0, -3]} {...fontProps}>
              Creative Design
            </Text>
    </group>
  )
}

useGLTF.preload("/diamond.glb")
