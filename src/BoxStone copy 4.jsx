import * as THREE from "three"
import { useRef, useMemo } from "react"
import { useFrame, useThree } from "@react-three/fiber"
import { useGLTF, MeshTransmissionMaterial } from "@react-three/drei"
import { useControls } from "leva"

/* ===================== LAVA SHADER MATERIAL ===================== */
const lavaMaterial = new THREE.ShaderMaterial({
  uniforms: {
    uTime: { value: 0 },
    uIntensity: { value: 0 },
    uColorHot: { value: new THREE.Color("#ff4d00") },
    uColorDark: { value: new THREE.Color("#3a0500") },
  },
  vertexShader: `
    varying vec2 vUv;
    void main(){
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0);
    }
  `,
  fragmentShader: `
    varying vec2 vUv;
    uniform float uTime;
    uniform float uIntensity;
    uniform vec3 uColorHot;
    uniform vec3 uColorDark;

    float hash(vec2 p){
      return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453123);
    }
    float noise(vec2 p){
      vec2 i = floor(p);
      vec2 f = fract(p);
      float a = hash(i);
      float b = hash(i + vec2(1.0,0.0));
      float c = hash(i + vec2(0.0,1.0));
      float d = hash(i + vec2(1.0,1.0));
      vec2 u = f*f*(3.0-2.0*f);
      return mix(a,b,u.x) + (c-a)*u.y*(1.0-u.x) + (d-b)*u.x*u.y;
    }

    void main(){
      vec2 uv = vUv * 6.0;
      float t = uTime * 0.6;
      float n = noise(uv + t) + noise(uv*2.0 - t*1.5)*0.5;
      n = smoothstep(0.3,1.0,n);
      float heat = pow(n * uIntensity * 2.0, 1.5);
      vec3 lava = mix(uColorDark, uColorHot, heat);
      lava *= (1.5 + heat);
      gl_FragColor = vec4(lava,1.0);
    }
  `,
})

lavaMaterial.side = THREE.DoubleSide
lavaMaterial.depthWrite = false
lavaMaterial.toneMapped = false
lavaMaterial.polygonOffset = true
lavaMaterial.polygonOffsetFactor = -1
lavaMaterial.polygonOffsetUnits = -1
/* =============================================================== */

export default function BoxStone(props) { 
  const { nodes } = useGLTF("/box-stone.glb")
  const groupRef = useRef()
  const { raycaster, mouse, camera } = useThree()

  const materialProps = useControls({
    thickness: { value: 0.45, min: 0, max: 3, step: 0.05 },
    roughness: { value: 0.05, min: 0, max: 1, step: 0.01 },
    transmission: { value: 1, min: 0, max: 1, step: 0.1 },
    ior: { value: 1.45, min: 0, max: 3, step: 0.1 },
    chromaticAberration: { value: 0.03, min: 0, max: 1 },
    backside: { value: true },
    anisotropicBlur: { value: 0.3, min: 0, max: 3, step: 0.1 },
    distortion: { value: 0.25, min: 0, max: 3, step: 0.1 },
    distortionScale: { value: 0.3, min: 0, max: 3, step: 0.1 },
  })

  const hasHover = useRef(false)
  const hitPoint = useRef(null)
  const smoothHit = useRef(new THREE.Vector3())
  const meshData = useRef(new Map())

  const stoneCenter = useMemo(() => {
    const box = new THREE.Box3()
    Object.values(nodes).forEach((n) => {
      if (n.isMesh) box.expandByObject(n)
    })
    return box.getCenter(new THREE.Vector3())
  }, [nodes])

  useFrame(({ clock }) => {
    if (!groupRef.current) return

    raycaster.setFromCamera(mouse, camera)
    const hits = raycaster.intersectObjects(groupRef.current.children, false)

    hasHover.current = hits.length > 0
    if (hasHover.current) {
      if (!hitPoint.current) {
        hitPoint.current = hits[0].point.clone()
        smoothHit.current.copy(hitPoint.current)
      } else hitPoint.current.copy(hits[0].point)
      smoothHit.current.lerp(hitPoint.current, 0.15)
    }

    lavaMaterial.uniforms.uTime.value += 0.02

    groupRef.current.children.forEach((mesh) => {
      if (!meshData.current.has(mesh)) {
        const initial = mesh.position.clone()
        const dir = initial.clone().sub(stoneCenter).normalize()
        meshData.current.set(mesh, {
          initial,
          dir,
          rand: 0.6 + Math.random() * 0.6,
          phase: Math.random() * Math.PI * 2,
        })
      }

      const d = meshData.current.get(mesh)
      let influence = 0

      if (hasHover.current) {
        const dist = smoothHit.current.distanceTo(mesh.position)
        influence = THREE.MathUtils.smoothstep(1 - dist / 2.5, 0, 1)
      }

      const lift = influence * d.rand * 1.4
      const hover =
        Math.sin(clock.elapsedTime * 2 + d.phase) * 0.03 * influence

      const target = d.initial
        .clone()
        .add(d.dir.clone().multiplyScalar(lift))
        .add(new THREE.Vector3(0, hover, 0))

      mesh.position.lerp(target, 0.12)

      if (mesh.material?.name === "LAVA_INSIDE") {
        mesh.material = lavaMaterial
        lavaMaterial.uniforms.uIntensity.value = THREE.MathUtils.lerp(
          lavaMaterial.uniforms.uIntensity.value,
          influence * 2.5,
          0.15
        )
        mesh.position.add(d.dir.clone().multiplyScalar(-0.03))
      }
    })
  })

  return (
    <group ref={groupRef} {...props} dispose={null}>
      {Object.values(nodes)
        .filter((n) => n.isMesh)
        .map((n) =>
          n.material?.name === "LAVA_INSIDE" ? (
            <mesh
              key={n.uuid}
              geometry={n.geometry}
              position={n.position}
              castShadow
              receiveShadow
            />
          ) : (
            <mesh
              key={n.uuid}
              geometry={n.geometry}
              position={n.position}
              castShadow
              receiveShadow
            >
              <MeshTransmissionMaterial {...materialProps} />
            </mesh>
          )
        )}
    </group>
  )
}

useGLTF.preload("/box-stone.glb")
