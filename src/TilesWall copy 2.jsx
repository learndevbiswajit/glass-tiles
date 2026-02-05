import * as THREE from "three"
import { useMemo, useRef, useEffect } from "react"
import { useFrame, useThree } from "@react-three/fiber"

/**
 * Hex Tiles Wall – CLEAN VERSION
 * - InstancedMesh
 * - Raycaster hover
 * - Z push + X rotation
 */
export default function TilesWall({
  rows = 12,
  cols = 16,
  radius = 0.4,
  hoverRadius = 1.8,
}) {
  const meshRef = useRef()
  const { camera, mouse, raycaster } = useThree()

  const dummy = useMemo(() => new THREE.Object3D(), [])

  // =========================
  // 1️⃣ HEX GEOMETRY
  // =========================
  const geometry = useMemo(() => {
    const geo = new THREE.CircleGeometry(radius, 6)
    geo.rotateZ(Math.PI / 6)
    return geo
  }, [radius])

  // =========================
  // 2️⃣ MATERIAL
  // =========================
  const material = useMemo(() => {
    return new THREE.MeshStandardMaterial({
      color: "#bdbdbd",
      roughness: 0.6,
      metalness: 0.0,
    })
  }, [])

  // =========================
  // 3️⃣ GRID DATA (STORE POSITIONS)
  // =========================
  const tileCount = rows * cols
  const positions = useMemo(() => {
    const arr = []

    const xGap = radius * 1.8
    const yGap = Math.sqrt(2.5) * radius

    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        let x = col * xGap
        let y = row * yGap

        if (row % 2 === 1) x += xGap / 2

        x -= (cols * xGap) / 2
        y -= (rows * yGap) / 2

        arr.push({ x, y })
      }
    }
    return arr
  }, [rows, cols, radius])

  // =========================
  // 4️⃣ INITIAL SETUP
  // =========================
  useEffect(() => {
    if (!meshRef.current) return

    positions.forEach((p, i) => {
      dummy.position.set(p.x, p.y, 0)
      dummy.rotation.set(0, 0, 0)
      dummy.scale.set(1, 1, 1)
      dummy.updateMatrix()
      meshRef.current.setMatrixAt(i, dummy.matrix)
    })

    meshRef.current.instanceMatrix.needsUpdate = true
  }, [positions, dummy])

  // =========================
  // 5️⃣ HOVER LOGIC
  // =========================
  useFrame(() => {
    if (!meshRef.current) return

    raycaster.setFromCamera(mouse, camera)
    const planeZ = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0)
    const hit = new THREE.Vector3()
    raycaster.ray.intersectPlane(planeZ, hit)

    positions.forEach((p, i) => {
      const d = hit.distanceTo(new THREE.Vector3(p.x, p.y, 0))
      const influence = Math.max(0, 1 - d / hoverRadius)

      dummy.position.set(p.x, p.y, -influence * 0.4)
      dummy.rotation.set(
        influence * THREE.MathUtils.degToRad(35),
        0,
        0
      )
      dummy.updateMatrix()
      meshRef.current.setMatrixAt(i, dummy.matrix)
    })

    meshRef.current.instanceMatrix.needsUpdate = true
  })

  // =========================
  // 6️⃣ RENDER
  // =========================
  return (
    <instancedMesh
      ref={meshRef}
      args={[geometry, material, tileCount]}
      frustumCulled={false}
    />
  )
}
