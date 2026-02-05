import * as THREE from "three"
import { useMemo, useRef, useEffect } from "react"

/**
 * Hex Tiles Wall
 * - InstancedMesh
 * - Proper hex layout (row offset)
 * - One hex geometry, many instances
 */
export default function TilesWall({
  rows = 12,
  cols = 16,
  radius = 0.4,      // hex size
}) {
  const meshRef = useRef()

  // =========================
  // 1️⃣ HEX GEOMETRY (ONE TILE)
  // =========================
const geometry = useMemo(() => {
  const geo = new THREE.CircleGeometry(radius, 6)
  geo.rotateZ(Math.PI / 6) // 🔥 this fixes orientation
  return geo
}, [radius])


  // =========================
  // 2️⃣ MATERIAL (TEMP)
  // =========================
  const material = useMemo(() => {
    return new THREE.MeshStandardMaterial({
      color: "#e5e5e5",
      roughness: 0.5,
      metalness: 0.0,
    })
  }, [])

  // =========================
  // 3️⃣ HEX GRID MATH
  // =========================
  const tileCount = rows * cols

  const dummy = useMemo(() => new THREE.Object3D(), [])

  useEffect(() => {
    const xGap = radius * 1.75
    const yGap = Math.sqrt(2.3) * radius

 


    let index = 0

    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        let x = col * xGap
        let y = row * yGap

        // 🔥 MAGIC: alternate row offset
        if (row % 2 === 1) {
          x += xGap / 2
        }

        // center wall
        x -= (cols * xGap) / 2
        y -= (rows * yGap) / 2

        dummy.position.set(x, y, 0)
        dummy.rotation.set(0, 0, 0)
        dummy.scale.set(1, 1, 1)
        dummy.updateMatrix()

        meshRef.current.setMatrixAt(index, dummy.matrix)
        index++
      }
    }

    meshRef.current.instanceMatrix.needsUpdate = true
  }, [rows, cols, radius, dummy])

  // =========================
  // 4️⃣ RENDER
  // =========================
  return (
    <instancedMesh
      ref={meshRef}
       frustumCulled={false}
      args={[geometry, material, tileCount]}
    />
  )
}
