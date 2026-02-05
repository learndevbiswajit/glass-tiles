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

  const { camera, mouse, raycaster, clock } = useThree()
  const dummy = useMemo(() => new THREE.Object3D(), [])

  // =========================
  // TIMING CONTROL
  // =========================
  const lastMoveTime = useRef(0)
  const returnStartTime = useRef(null)

  // =========================
  // GEOMETRIES
  // =========================
  const borderGeo = useMemo(() => {
    const g = new THREE.CircleGeometry(radius, 6)
    g.rotateZ(Math.PI / 6)
    return g
  }, [radius])

  const innerGeo = useMemo(() => {
    const g = new THREE.CircleGeometry(radius * 0.96, 6)
    g.rotateZ(Math.PI / 6)
    return g
  }, [radius])

  // =========================
  // MATERIALS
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
  // TILE DATA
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
          currentZ: 0,
          currentRot: new THREE.Euler(0, 0, 0),
        })
      }
    }
    return arr
  }, [rows, cols, radius])

  // =========================
  // INITIAL MATRICES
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
  // HOVER + RETURN LOGIC
  // =========================
  useFrame(() => {
    const time = clock.getElapsedTime()

    // detect mouse movement
    if (Math.abs(mouse.x) > 0.0001 || Math.abs(mouse.y) > 0.0001) {
      lastMoveTime.current = time
      returnStartTime.current = null
    }

    raycaster.setFromCamera(mouse, camera)
    const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0)
    const hit = new THREE.Vector3()
    raycaster.ray.intersectPlane(plane, hit)

    const idleTime = time - lastMoveTime.current

    // start return after 3 sec idle
    if (idleTime > 3 && returnStartTime.current === null) {
      returnStartTime.current = time
    }

    const returning = returnStartTime.current !== null
    const returnT = returning
      ? THREE.MathUtils.clamp((time - returnStartTime.current) / 6, 0, 1)
      : 0

    tiles.forEach((t, i) => {
      let targetZ = 0
      let targetRot = new THREE.Euler(0, 0, 0)

      if (!returning) {
        const d = hit.distanceTo(t.base)
        const falloff = THREE.MathUtils.clamp(1 - d / hoverRadius, 0, 1)
        const strength = falloff * falloff

        targetZ = strength * maxLift
        targetRot.set(
          t.rotRand.x * strength,
          t.rotRand.y * strength,
          t.rotRand.z * strength
        )
      }

      // smooth return (6 seconds)
      t.currentZ = THREE.MathUtils.lerp(t.currentZ, targetZ, returning ? 1 - Math.pow(1 - returnT, 2) : 0.2)
      t.currentRot.x = THREE.MathUtils.lerp(t.currentRot.x, targetRot.x, returning ? 1 - Math.pow(1 - returnT, 2) : 0.2)
      t.currentRot.y = THREE.MathUtils.lerp(t.currentRot.y, targetRot.y, returning ? 1 - Math.pow(1 - returnT, 2) : 0.2)
      t.currentRot.z = THREE.MathUtils.lerp(t.currentRot.z, targetRot.z, returning ? 1 - Math.pow(1 - returnT, 2) : 0.2)

      dummy.position.set(t.base.x, t.base.y, t.currentZ)
      dummy.rotation.copy(t.currentRot)
      dummy.updateMatrix()

      borderRef.current.setMatrixAt(i, dummy.matrix)
      tileRef.current.setMatrixAt(i, dummy.matrix)
    })

    borderRef.current.instanceMatrix.needsUpdate = true
    tileRef.current.instanceMatrix.needsUpdate = true
  })

  // =========================
  // RENDER
  // =========================
  return (
    <>
      <instancedMesh
        ref={borderRef}
        args={[borderGeo, borderMat, tiles.length]}
        frustumCulled={false}
        castShadow
        receiveShadow
      />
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
