import { useEffect,useRef } from "react"
import { useThree, useFrame } from "@react-three/fiber"
import {
  EffectComposer,
  RenderPass,
  EffectPass,
  BloomEffect,
} from "postprocessing"

export default function BloomComposer() {
  const { gl, scene, camera, size } = useThree()
  const composer = useRef()

  useEffect(() => {
    const effect = new BloomEffect({
      intensity: 1.2,
      luminanceThreshold: 0.45,
      luminanceSmoothing: 0.29,
    })

    composer.current = new EffectComposer(gl)
    composer.current.addPass(
      new RenderPass(scene, camera)
    )
    composer.current.addPass(
      new EffectPass(camera, effect)
    )

    return () => composer.current?.dispose()
  }, [gl, scene, camera])

  useEffect(() => {
    composer.current?.setSize(size.width, size.height)
  }, [size])

  useFrame(() => {
    composer.current?.render()
  }, 1) // priority > default render

  return null
}
