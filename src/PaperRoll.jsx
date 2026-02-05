import * as THREE from "three"
import { useRef, useState } from "react"
import { useFrame } from "@react-three/fiber"
import { Html } from "@react-three/drei"

/* ================= SHADERS ================= */

const vertexShader = `
uniform float uRoll;
uniform float uRadius;

varying vec2 vUv;

void main() {

  vUv = uv;

  vec3 pos = position;

  /* =====================
     A-2 : ROLL (edge based)
     ===================== */

  // left edge = 0, right edge = 1
  float t = clamp(vUv.x, 0.0, 1.0);

  // roll angle
  float angle = t * uRoll * 3.1415926;

  // rotate X-Z to form a curl
  float x = pos.x;
  float z = pos.z;

  pos.x = x * cos(angle) - z * sin(angle);
  pos.z = x * sin(angle) + z * cos(angle);

  // lift for cylindrical feel
  pos.y += sin(angle) * uRadius;

  gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
}


`;

const fragmentShader = `
varying vec2 vUv;

void main() {
  vec3 color = vec3(0.3, 0.6, 0.8); // yoga mat color
  gl_FragColor = vec4(color, 1.0);
}

`;

/* ================= COMPONENT ================= */

export default function PaperRoll() {
  const mat = useRef()
  const [open, setOpen] = useState(false)

  useFrame((_, delta) => {
    if (!mat.current) return
    const target = open ? 1 : 0
    mat.current.uniforms.uProgress.value = THREE.MathUtils.lerp(
      mat.current.uniforms.uProgress.value,
      target,
      delta * 3.0 // FAST so you SEE it
    )
  })

  return (
    <>
      <mesh rotation={[-0.1, 0, 0]}>
        {/* HIGH SUBDIVISION IS MANDATORY */}
        <planeGeometry args={[2.4, 1.4, 200, 30]} />
        <shaderMaterial
          ref={mat}
          vertexShader={vertexShader}
          fragmentShader={fragmentShader}
          uniforms={{
            uProgress: { value: 0 },
            uRadius: { value: 0.4 }
          }}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* HTML BUTTON (100% VISIBLE) */}
      <Html center position={[0, -1.5, 0]}>
        <button
          onClick={() => setOpen(!open)}
          style={{
            padding: "12px 20px",
            fontSize: "16px",
            borderRadius: "6px",
            border: "none",
            cursor: "pointer",
            background: open ? "#ff6a00" : "#2ecc71",
            color: "#fff"
          }}
        >
          {open ? "Unfold Paper" : "Roll Paper"}
        </button>
      </Html>
    </>
  )
}
