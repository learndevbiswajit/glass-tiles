import * as THREE from "three"
import { useRef, useMemo, useEffect } from "react"
import { useFrame, useThree } from "@react-three/fiber"
import { useGLTF } from "@react-three/drei"

/* ===================== LAVA SHADER ===================== */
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
/* ====================================================== */

export function RedRock(props) {
  const { scene } = useGLTF("/red-rock-new.glb")

  const groupRef = useRef()
  const meshes = useRef([])
  const meshData = useRef(new Map())

  const { raycaster, mouse, camera } = useThree()

  const hitPoint = useRef(null)
  const smoothHit = useRef(new THREE.Vector3())
  const hasHover = useRef(false)

  /* collect meshes */
  useEffect(() => {
    meshes.current = []
    scene.traverse((o) => {
      if (o.isMesh) {
        meshes.current.push(o)
      }
    })
  }, [scene])

  /* stone center */
  const stoneCenter = useMemo(() => {
    const box = new THREE.Box3()
    meshes.current.forEach((m) => box.expandByObject(m))
    return box.getCenter(new THREE.Vector3())
  }, [])

  useFrame(({ clock }) => {
    if (!groupRef.current) return

    raycaster.setFromCamera(mouse, camera)
    const hits = raycaster.intersectObjects(meshes.current, true)

    hasHover.current = hits.length > 0
    if (hasHover.current) {
      hitPoint.current ||= hits[0].point.clone()
      hitPoint.current.copy(hits[0].point)
      smoothHit.current.lerp(hitPoint.current, 0.15)
    }

    lavaMaterial.uniforms.uTime.value += 0.02

    meshes.current.forEach((mesh) => {
      if (!meshData.current.has(mesh)) {
        const initial = mesh.position.clone()
        const worldPos = mesh.getWorldPosition(new THREE.Vector3())
        const dir = worldPos.clone().sub(stoneCenter).normalize()

        meshData.current.set(mesh, {
          initial,
          dir,
          rand: 0.6 + Math.random() * 0.9,
          phase: Math.random() * Math.PI * 2,
        })
      }

      const d = meshData.current.get(mesh)

      let influence = 0
      if (hasHover.current) {
        const dist = smoothHit.current.distanceTo(
          mesh.getWorldPosition(new THREE.Vector3())
        )
        influence = THREE.MathUtils.clamp(1 - dist / 4.5, 0, 1)
        influence *= influence
      }

      // 🔥 PURE RADIAL MOVE (no Y-axis bias)
      const blast = d.dir
        .clone()
        .multiplyScalar(influence * d.rand * 3)

      const target = d.initial.clone().add(blast)

      mesh.position.lerp(target, 0.12)

      // optional subtle rotation (also returns back)
      mesh.rotation.x = THREE.MathUtils.lerp(
        mesh.rotation.x,
        influence * 0.4 * d.rand,
        0.1
      )
      mesh.rotation.y = THREE.MathUtils.lerp(
        mesh.rotation.y,
        influence * 0.3 * d.rand,
        0.1
      )
    })
  })

  return (
    <group ref={groupRef} {...props}>
      <primitive object={scene} />
    </group>
  )
}

useGLTF.preload("/red-rock-new.glb")
