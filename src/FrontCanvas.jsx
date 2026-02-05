import React, { Suspense } from 'react'

import { Canvas } from '@react-three/fiber'

import {
  Environment,
  OrbitControls,
  PerspectiveCamera,
  SpotLight,
  SpotLightShadow
} from '@react-three/drei'
import { RotateAnimation } from './GlbComponent/RotateAnimation'
import { QuantamCube } from './GlbComponent/QuantamCube'

import { Torus } from './Torus'
import { Sprnil } from './Sprnil'
import AztecGlass from './AztecGlass'

import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import MedusaGlassWithText from './MedusaGlassWithText'

import { PerforatedSphere } from './PerforatedSphere'
import HollowGlassSphere from './HollowGlassSphere'
import { BoxStone } from './BoxStone'
import BloomComposer from './BloomComposer'
import { RedRock } from './RedRock'
import DimondStone from './DimondStone'
import HeroCoin from './HeroCoin'

import Attractors from './Physics/Attractors'
import PaperRoll from './PaperRoll'
import TilesWall from './TilesWall'

import TorchLight from './TorchLight'

import LavaPlane from './LavaPlane'


function Rotator ({ children, speed = 0.3 }) {
  const ref = useRef()

  useFrame((_, delta) => {
    if (ref.current) {
      ref.current.rotation.y += delta * speed
    }
  })

  return <group ref={ref}>{children}</group>
}

function FrontCanvas () {
  return (
    <div>
      <Canvas
        style={{ height: '100vh', width: '100vw', backgroundColor: '#020202' }}
      >
        {/* <directionalLight intensity={100} position={[0, 2, -1]} />
        <directionalLight intensity={100} position={[0, -2, -1]} />

        <directionalLight intensity={100} position={[2, 0, 0]} />
        <directionalLight intensity={100} position={[-2, 0, 0]} /> */}

        {/* <CircleScene /> */}
        <Environment preset='city' />
        {/* <Torus  position={[0, 0, -1]}/> */}
        <AztecGlass position={[0, 0, -10]} />
        
 <group position={[-30, 0, 50]}>
            {/* <SpotLight
  distance={550}
  angle={60}
  attenuation={80}
  anglePower={190} // Diffuse-cone anglePower (default: 5)
/> */}
{/* <SpotLight>   
  <SpotLightShadow
    distance={0.4} // Distance between the shadow caster and light
    alphaTest={0.5} // Sets the alpha value to be used when running an alpha test. See Material.alphaTest
    scale={1} //  Scale of the shadow caster plane
    map={undefined} // Texture - Pattern of the shadow
    shader={undefined} // Optional shader to run. Lets you add effects to the shadow map. See bellow
    width={512} // Width of the shadow map. The higher the more expnsive 
    height={512} // Height of the shadow map. The higher the more expnsive
  />
</SpotLight> */}
      </group>
 
<directionalLight
        position={[0, 0, -4]}
        intensity={1}
        color="#ffffff"
      />

      {/* FILL LIGHT */}
      <ambientLight intensity={0.3} />

      {/* RIM / LAVA GLOW LIGHT */}
      <pointLight
        position={[0, 1, 0]}
        intensity={4}
        color="#ff3300"
        distance={6}
      />
      <group position={[0, 0, -3]}>
<LavaPlane />
</group>
      <group position={[0, 0, 0]}>
       
          
        <TilesWall rows={30} cols={50} />
      </group>

        <Rotator speed={-0.15}>
          <QuantamCube scale={2.7} position={[0, -1, -15]} />
        </Rotator>
        {/* <PaperRoll /> */}
        {/* <TilesWall rows={30} cols={50} position={[50, 50, 50]} /> */}
        {/* <HeroCoin position={[0, 0, 0]} /> */}

        {/* <DimondStone rotation={[0,8,0.5]} position={[0, -1, 0]}  /> */}

        {/* <Sprnil position={[0, -2 , -4]} /> */}

        {/* <PerforatedSphere
        radius={1}
        holeSize={0.32}
        density={16}
      /> */}

        {/* <HollowGlassSphere  position={[0, 0 , -100]} />   */}
        {/* <BoxStone position={[10, 3 , 5]}/>
<RedRock position={[10, 3 , 2]}/> */}

        {/* <BloomComposer/> */}
        {/* <OrbitControls/> */}

        {/* <Attractors count={500} /> */}
        <PerspectiveCamera
          makeDefault
          position={[0, 0, 30]}
          rotation={[0, 0, 0]}
          fov={100}
          near={0.1}
          far={200}
        />
     
      </Canvas>
    </div>
  )
}

export default FrontCanvas
