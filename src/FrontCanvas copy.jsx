import React  ,{Suspense } from 'react';

import { Canvas } from '@react-three/fiber'

import { Environment, OrbitControls, PerspectiveCamera, SpotLight } from "@react-three/drei";
import { RotateAnimation } from './GlbComponent/RotateAnimation';
import { QuantamCube } from './GlbComponent/QuantamCube';
 
import { Torus } from './Torus';
import { Sprnil } from './Sprnil';
import AztecGlass from './AztecGlass';
  
import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import MedusaGlassWithText from './MedusaGlassWithText';

import { PerforatedSphere } from './PerforatedSphere';
import HollowGlassSphere from './HollowGlassSphere';
import { BoxStone } from './BoxStone';
import BloomComposer from './BloomComposer';
import { RedRock } from './RedRock';
import DimondStone from './DimondStone';
import HeroCoin from './HeroCoin';
 
 
 

function Rotator({ children, speed = 0.3 }) {
  const ref = useRef()

  useFrame((_, delta) => {
    if (ref.current) {
      ref.current.rotation.y += delta * speed
    }
  })

  return <group ref={ref}>{children}</group>
}








function FrontCanvas() {
  return (
    <div>

      <Canvas style={{ height: "100vh", width: "100vw", backgroundColor: "#020202", }}>

        {/* <directionalLight intensity={100} position={[0, 2, -1]} />
        <directionalLight intensity={100} position={[0, -2, -1]} />

        <directionalLight intensity={100} position={[2, 0, 0]} />
        <directionalLight intensity={100} position={[-2, 0, 0]} /> */}

{/* <CircleScene /> */}
        <Environment preset='city' />
        {/* <Torus  position={[0, 0, -1]}/> */}
        {/* <AztecGlass  position={[0, -5.5, 0]}/> */}
 <Rotator speed={0.05}>
    <QuantamCube />
  </Rotator> 

<HeroCoin position={[0, 0, 0]} />
 
    <DimondStone rotation={[0,8,0.5]} position={[0, -1, 0]}  />
 

 {/* <Sprnil position={[0, -2 , -4]} /> */}

{/* <PerforatedSphere
        radius={1}
        holeSize={0.32}
        density={16}
      /> */}  
 


 {/* <HollowGlassSphere  position={[0, 0 , -100]} /> */}
{/* <BoxStone/>
<RedRock position={[0, 3 , 2]}/> */}
{/* <BloomComposer/> */}
 <OrbitControls/>
       </Canvas>



    </div>
  )
}

export default FrontCanvas