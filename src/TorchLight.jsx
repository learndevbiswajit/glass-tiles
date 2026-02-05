import { useRef } from "react"
import { useFrame, useThree } from "@react-three/fiber"
import { SpotLight } from "@react-three/drei"
import * as THREE from "three"

export default function TorchLight({ targetZ = -30 }) {
  const light = useRef()
  const { camera } = useThree()

  useFrame(() => {
    if (!light.current) return

    // light stays on camera
    light.current.position.copy(camera.position)

    // 🔥 LOOK AT WALL
    light.current.target.position.set(
      camera.position.x,
      camera.position.y,
      targetZ
    )
    light.current.target.updateMatrixWorld()
  })

  return (
    <SpotLight
      ref={light}
      intensity={30}
      distance={200}
      angle={Math.PI / 5}   // 🔥 wider cone
      penumbra={0.25}
      decay={2}
      castShadow
      color="#ffffff"
    />
  )
}
