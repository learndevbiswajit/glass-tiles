// TilesWall.jsx
import * as THREE from "three"
import { useMemo, useRef, useEffect } from "react"
import { useFrame, useThree } from "@react-three/fiber"

export default function TilesWall({
  rows = 12,
  cols = 16,
  radius = 2,
  hoverRadius = 10,
  maxLift = -12,
}) {
  const borderRef = useRef()
  const tileRef = useRef()

  const { camera, mouse, raycaster } = useThree()
  const dummy = useMemo(() => new THREE.Object3D(), [])

  // =========================
  // 1️⃣ GEOMETRIES
  // =========================
  const borderGeo = useMemo(() => {
    const g = new THREE.CircleGeometry(radius, 6)
    g.rotateZ(Math.PI / 6)
    return g
  }, [radius])

  const innerGeo = useMemo(() => {
    const g = new THREE.CircleGeometry(radius * 0.96, 6) // 👈 border thickness
    g.rotateZ(Math.PI / 6)
    return g
  }, [radius])

  // =========================
  // 2️⃣ MATERIALS
  // =========================
  const borderMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#0b0b0b",
        roughness: 0.8,
        metalness: 0.1,
      }),
    []
  )

  const tileMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#1a1a1a",
        roughness: 0.4,
        metalness: 0.6,
      }),
    []
  )

  // =========================
  // 3️⃣ TILE DATA
  // =========================
  const tiles = useMemo(() => {
    const arr = []
    const xGap = radius * 1.7
    const yGap = Math.sqrt(2.2) * radius

    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        let x = col * xGap
        let y = row * yGap

        if (row % 2 === 1) x += xGap / 2

        x -= (cols * xGap) / 2
        y -= (rows * yGap) / 2

        arr.push({
          base: new THREE.Vector3(x, y, 0),
          rotRand: new THREE.Vector3(
            Math.random() * 0.6,
            Math.random() * 0.3,
            Math.random() * 0.3
          ),
        })
      }
    }
    return arr
  }, [rows, cols, radius])

  // =========================
  // 4️⃣ INITIAL MATRICES
  // =========================
  useEffect(() => {
    tiles.forEach((t, i) => {
      dummy.position.copy(t.base)
      dummy.rotation.set(0, 0, 0)
      dummy.updateMatrix()

      borderRef.current.setMatrixAt(i, dummy.matrix)
      tileRef.current.setMatrixAt(i, dummy.matrix)
    })

    borderRef.current.instanceMatrix.needsUpdate = true
    tileRef.current.instanceMatrix.needsUpdate = true
  }, [tiles, dummy])

  // =========================
  // 5️⃣ HOVER BLAST
  // =========================
  useFrame(() => {
    if (!borderRef.current) return

    raycaster.setFromCamera(mouse, camera)
    const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0)
    const hit = new THREE.Vector3()
    raycaster.ray.intersectPlane(plane, hit)

    tiles.forEach((t, i) => {
      const d = hit.distanceTo(t.base)
      const falloff = THREE.MathUtils.clamp(1 - d / hoverRadius, 0, 1)
      const strength = falloff * falloff

      dummy.position.set(
        t.base.x,
        t.base.y,
        strength * maxLift
      )

      dummy.rotation.set(
        t.rotRand.x * strength,
        t.rotRand.y * strength,
        t.rotRand.z * strength
      )

      dummy.updateMatrix()

      borderRef.current.setMatrixAt(i, dummy.matrix)
      tileRef.current.setMatrixAt(i, dummy.matrix)
    })

    borderRef.current.instanceMatrix.needsUpdate = true
    tileRef.current.instanceMatrix.needsUpdate = true
  })

  // =========================
  // 6️⃣ RENDER
  // =========================
  return (
    <>
      {/* BORDER */}
      <instancedMesh
        ref={borderRef}
        args={[borderGeo, borderMat, tiles.length]}
        frustumCulled={false}
        castShadow
        receiveShadow
      />

      {/* INNER TILE */}
      <instancedMesh
        ref={tileRef}
        args={[innerGeo, tileMat, tiles.length]}
        frustumCulled={false}
        castShadow
        receiveShadow
      />
    </>
  )
}
