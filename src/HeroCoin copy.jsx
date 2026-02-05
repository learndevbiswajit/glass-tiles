import * as THREE from "three"
import { useRef, useMemo, useEffect } from "react"
import { useFrame, useThree } from "@react-three/fiber"
import { useGLTF, useTexture } from "@react-three/drei"
import gsap from "gsap"

/* ============================
   METALLIC SHADER MATERIAL
============================ */

function createMetalMaterial(color, logoTex) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uColor: { value: new THREE.Color(color) },
      uGlowColor: { value: new THREE.Color(color).multiplyScalar(1.4) },
      uRimPower: { value: 2.0 },
      uRoughness: { value: 0.54 },
      uMetallic: { value: 1.0 },
      uLightDir: { value: new THREE.Vector3(0.3, 0.7, 1).normalize() },
      uLogoTex: { value: logoTex },
    },

    vertexShader: `
      varying vec3 vNormal;
      varying vec3 vWorldPos;
      varying vec2 vUv;

      void main() {
        vUv = uv;
        vNormal = normalize(normalMatrix * normal);
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vWorldPos = worldPos.xyz;
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,

    fragmentShader: `
      uniform float uTime;
      uniform vec3 uColor;
      uniform vec3 uGlowColor;
      uniform float uRimPower;
      uniform float uRoughness;
      uniform float uMetallic;
      uniform vec3 uLightDir;
      uniform sampler2D uLogoTex;

      varying vec3 vNormal;
      varying vec3 vWorldPos;
      varying vec2 vUv;

      void main() {
        vec3 N = normalize(vNormal);
        vec3 V = normalize(cameraPosition - vWorldPos);
        vec3 L = normalize(uLightDir);

        float diff = max(dot(N, L), 0.0);

        vec3 H = normalize(L + V);
        float spec = pow(max(dot(N, H), 0.0), mix(24.0, 120.0, 1.0 - uRoughness));

        float rim = pow(1.0 - max(dot(N, V), 0.0), uRimPower);

        float sweep = sin(uTime * 1.4 + vWorldPos.y * 3.5) * 0.5 + 0.5;

        float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.0);

        vec3 baseCol = uColor * diff;
        vec3 specCol = vec3(1.0) * spec * uMetallic;
        vec3 rimCol = uGlowColor * rim * 1.2;
        vec3 sweepCol = uGlowColor * sweep * 0.18;
        vec3 envCol = vec3(0.6, 0.8, 1.0) * fresnel * 0.35;

        vec3 metalColor = baseCol + specCol + rimCol + sweepCol + envCol;

        // --- Logo overlay (centered round) ---
        vec2 uv = vUv * 2.0 - 1.0;     // -1..1
        float r = length(uv);
        float mask = smoothstep(0.6, 0.55, r); // circular mask

        vec4 logo = texture2D(uLogoTex, vUv);
        vec3 logoCol = logo.rgb * 1.2;

        vec3 finalColor = mix(metalColor, logoCol, logo.a * mask);

        gl_FragColor = vec4(finalColor, 1.0);
      }
    `,
  })
}

/* ============================
   HERO COIN CHAIN
============================ */

export default function HeroCoin(props) {
  const group = useRef()
  const coinRefs = useRef([])

  const { scene } = useGLTF("/coin.glb")
  const logoTex = useTexture("/bitcoin.png")

  logoTex.flipY = false
  logoTex.colorSpace = THREE.SRGBColorSpace

  const COLORS = [
    "#18f7ff",
    "#5cff9d",
    "#7b7cff",
    "#ffcf4d",
    "#ff6ad5",
    "#6dffea",
    "#9cff57",
    "#ff9f43",
    "#57b6ff",
    "#c77dff",
    "#3dff9f",
    "#ffd166",
  ]

  const COUNT = 12
  const RADIUS_X = 5
  const RADIUS_Z = 5
  const HELIX_HEIGHT = 0

  const coinsData = useMemo(() => {
    const arr = []
    for (let i = 0; i < COUNT; i++) {
      const t = i / COUNT
      const angle = t * Math.PI * 2

      const x = Math.cos(angle) * RADIUS_X
      const z = Math.sin(angle) * RADIUS_Z
      const y = Math.sin(angle * 2.0) * HELIX_HEIGHT * 0.5

      arr.push({
        id: i,
        basePos: new THREE.Vector3(x, y, z),
        baseRot: new THREE.Euler(0, -angle, 0),
        offset: Math.random() * Math.PI * 2,
        material: createMetalMaterial(COLORS[i % COLORS.length], logoTex),
      })
    }
    return arr
  }, [logoTex])

  const baseCoin = useMemo(() => {
    const s = scene.clone(true)
    return s
  }, [scene])

  /* ============================
     GSAP PATTERN TIMELINE
  ============================ */

  useEffect(() => {
    if (!group.current) return

    const tl = gsap.timeline({ repeat: -1, defaults: { ease: "power2.inOut" } })

    tl.to(group.current.rotation, { y: "+=6.283", duration: 6 })

    tl.to(
      coinRefs.current.map((c) => c.position),
      {
        x: (i) => coinsData[i].basePos.x * 0.7,
        z: (i) => coinsData[i].basePos.z * 0.7,
        duration: 2.5,
        stagger: 0.05,
      }
    )
    tl.to(
      coinRefs.current.map((c) => c.position),
      {
        x: (i) => coinsData[i].basePos.x,
        z: (i) => coinsData[i].basePos.z,
        duration: 2.5,
        stagger: 0.05,
      }
    )

    tl.to(
      coinRefs.current.map((c) => c.position),
      {
        y: (i) => coinsData[i].basePos.y + Math.sin(i) * 0.8,
        duration: 2.8,
        stagger: 0.08,
      }
    )
    tl.to(
      coinRefs.current.map((c) => c.position),
      {
        y: (i) => coinsData[i].basePos.y,
        duration: 2.8,
        stagger: 0.08,
      }
    )

    tl.to(group.current.rotation, { x: 0.6, z: 0.25, duration: 3 })
    tl.to(group.current.rotation, { x: 0.25, z: 0.0, duration: 3 })

    return () => tl.kill()
  }, [coinsData])

  /* ============================
     FRAME LOOP
  ============================ */

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime

    group.current.rotation.y += delta * 0.08

    coinsData.forEach((c, i) => {
      const ref = coinRefs.current[i]
      if (!ref) return

      ref.rotation.x = Math.sin(t * 0.6 + c.offset) * 0.25
      ref.rotation.z = Math.sin(t * 0.4 + c.offset) * 0.15

      c.material.uniforms.uTime.value += delta
    })
  })

  return (
    <group ref={group} {...props} scale={1.45} rotation={[0.25, 0, 0]}>
      {coinsData.map((c, i) => (
        <group
          key={c.id}
          ref={(el) => (coinRefs.current[i] = el)}
          position={c.basePos}
          rotation={c.baseRot}
        >
          {/* Front */}
          <primitive
            object={baseCoin.clone()}
            onUpdate={(obj) => {
              obj.traverse((child) => {
                if (child.isMesh) {
                  child.material = c.material
                }
              })
            }}
          />

          {/* Back (mirrored) */}
          <primitive
            object={baseCoin.clone()}
            scale={[-1, 1, 1]}
            onUpdate={(obj) => {
              obj.traverse((child) => {
                if (child.isMesh) {
                  child.material = c.material
                }
              })
            }}
          />
        </group>
      ))}
    </group>
  )
}

useGLTF.preload("/coin.glb")
