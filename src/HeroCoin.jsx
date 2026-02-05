import * as THREE from "three"
import { useRef, useMemo } from "react"
import { useGLTF } from "@react-three/drei"
import { useControls } from "leva"

/* ============================
   HERO COIN RING (STATIC)
   + Per-coin XYZ ROTATION via Leva
============================ */

export default function HeroCoin(props) {
  const group = useRef()

  const { scene } = useGLTF("/coin.glb")

  // 🎛 Leva controls
  const {
    ringRotation,
    coinRotX,
    coinRotY,
    coinRotZ,
  } = useControls("Hero Coin Controls", {
    ringRotation: {
      label: "Ring Y Rotation",
      value: 0,
      min: -Math.PI,
      max: Math.PI,
      step: 0.001,
    },

    coinRotX: {
      label: "Coin Rot X",
      value: 0,
      min: -Math.PI,
      max: Math.PI,
      step: 0.001,
    },

    coinRotY: {
      label: "Coin Rot Y",
      value: 0,
      min: -Math.PI,
      max: Math.PI,
      step: 0.001,
    },

    coinRotZ: {
      label: "Coin Rot Z",
      value: 0,
      min: -Math.PI,
      max: Math.PI,
      step: 0.001,
    },
  })

  const COUNT = 15
  const RADIUS = 5

  const coinsData = useMemo(() => {
    const arr = []

    for (let i = 0; i < COUNT; i++) {
      const t = i / COUNT
      const angle = t * Math.PI * 2

      const x = Math.cos(angle) * RADIUS
      const z = Math.sin(angle) * RADIUS

      arr.push({
        id: i,
        angle,
        position: new THREE.Vector3(x, 0, z),
      })
    }

    return arr
  }, [])

  const baseCoin = useMemo(() => scene.clone(true), [scene])

  return (
    <group ref={group} {...props} rotation={[0, ringRotation, 0]}>
      {coinsData.map((c) => {
        const coin = baseCoin.clone(true)

        return (
          <group
            key={c.id}
            position={c.position}
            rotation={[
              coinRotX,
              -c.angle + coinRotY, // tangent + user Y rotation
              coinRotZ,
            ]}
          >
            <primitive object={coin} />
          </group>
        )
      })}
    </group>
  )
}

useGLTF.preload("/coin.glb")
