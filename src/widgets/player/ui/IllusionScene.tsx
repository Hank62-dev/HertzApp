import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { Color, DataTexture, FloatType, LinearFilter, MathUtils, RedFormat, Vector2, type IUniform, type ShaderMaterial } from 'three'
import { bandsOf, readSound, usePlayer } from '@/features/player'
import { oklch } from '@/shared/lib/color'
import { analyse } from '../model/figures'
import { illusionFragment, illusionVertex } from './illusion.glsl'

const BANDS = 32
const READ_EVERY_S = 0.12
/** The length that counts as 1 in the shader: the height, or less on tall screens so the balls still fit. */
const unitOf = (width: number, height: number) => Math.min(height, width * 1.2)

interface Uniforms extends Record<string, IUniform> {
  uSize: { value: Vector2 }; uUnit: { value: number }; uPointer: { value: Vector2 }; uTime: { value: number }; uBass: { value: number }; uMid: { value: number }; uTravel: { value: number }
  uLook: { value: number }; uFade: { value: number }; uBands: { value: DataTexture }; uInk: { value: Color }; uLight: { value: Color }; uPop: { value: Color }
}
function createUniforms(): Uniforms {
  const bands = new DataTexture(new Float32Array(BANDS), BANDS, 1, RedFormat, FloatType)
  bands.minFilter = bands.magFilter = LinearFilter
  return {
    uSize: { value: new Vector2(1, 1) }, uUnit: { value: 1 }, uPointer: { value: new Vector2(9, 9) }, uTime: { value: 0 }, uBass: { value: 0.2 }, uMid: { value: 0.2 }, uTravel: { value: 0 },
    uLook: { value: 0 }, uFade: { value: 0 }, uBands: { value: bands }, uInk: { value: new Color('#121014') }, uLight: { value: new Color('#fffaf0') }, uPop: { value: new Color() },
  }
}
export interface IllusionProps { look: number; hue: number; fade: boolean; paused: boolean; onHertz?: (hertz: number | null) => void }

function Sheet({ look, hue, fade, onHertz }: Omit<IllusionProps, 'paused'>) {
  const still = useReducedMotion() ?? false
  const material = useRef<ShaderMaterial>(null)
  const [uniforms] = useState(createUniforms)
  const read = useRef(0)
  const pointer = useRef({ x: 9, y: 9 })
  const { gl, invalidate } = useThree()
  useEffect(() => invalidate(), [look, hue, fade, invalidate])
  useEffect(() => {
    const follow = (e: PointerEvent) => {
      const box = gl.domElement.getBoundingClientRect()
      const unit = unitOf(box.width, box.height)
      pointer.current = e.pointerType === 'mouse' ? { x: (e.clientX - box.left - box.width / 2) / unit, y: (box.top + box.height / 2 - e.clientY) / unit } : { x: 9, y: 9 }
    }
    addEventListener('pointermove', follow, { passive: true })
    return () => removeEventListener('pointermove', follow)
  }, [gl])

  useFrame(({ clock, size, viewport }, rawDelta) => {
    const u = material.current?.uniforms as Uniforms | undefined
    if (!u) return
    const delta = Math.min(rawDelta, 0.1)
    const now = clock.elapsedTime
    const { playing } = usePlayer.getState()
    const sound = playing ? readSound() : null
    if (now - read.current > READ_EVERY_S) { read.current = now; onHertz?.(sound ? (analyse(sound)?.hertz ?? null) : null) }
    // Breathes by itself while nothing plays.
    const bands = sound && !still ? bandsOf(sound, BANDS) : null
    const data = u.uBands.value.image.data as Float32Array
    for (let i = 0; i < BANDS; i++) {
      const wanted = bands ? bands[i]! : 0.22 + 0.14 * Math.sin(now * 0.6 + i * 0.5)
      data[i] = MathUtils.damp(data[i]!, wanted, wanted > data[i]! ? 14 : 4, delta)
    }
    u.uBands.value.needsUpdate = true
    const average = (from: number, to: number) => data.slice(from, to).reduce((sum, v) => sum + v, 0) / (to - from)
    u.uBass.value = MathUtils.damp(u.uBass.value, average(0, 7), 9, delta)
    u.uMid.value = MathUtils.damp(u.uMid.value, average(9, 20), 9, delta)
    u.uSize.value.set(size.width * viewport.dpr, size.height * viewport.dpr)
    u.uUnit.value = unitOf(size.width, size.height) * viewport.dpr
    u.uLook.value = look
    u.uFade.value = fade ? 1 : 0
    u.uPop.value.setRGB(...oklch(0.82, 0.15, (hue + 165) % 360))
    if (still) return
    u.uTime.value = now
    u.uTravel.value += delta * (0.12 + 0.55 * u.uBass.value)
    u.uPointer.value.set(MathUtils.damp(u.uPointer.value.x, pointer.current.x, 7, delta), MathUtils.damp(u.uPointer.value.y, pointer.current.y, 7, delta))
  })
  return <mesh frustumCulled={false}><planeGeometry args={[2, 2]} /><shaderMaterial ref={material} uniforms={uniforms} vertexShader={illusionVertex} fragmentShader={illusionFragment} transparent premultipliedAlpha depthTest={false} /></mesh>
}

export default function IllusionScene({ paused, ...props }: IllusionProps) {
  const still = useReducedMotion() ?? false
  const frame = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(true)
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setVisible(entry!.isIntersecting))
    observer.observe(frame.current!)
    return () => observer.disconnect()
  }, [])
  return (
    <div ref={frame} className="size-full" aria-hidden>
      <Canvas resize={{ offsetSize: true }} flat linear dpr={[1, 2]} frameloop={!visible || paused ? 'never' : still ? 'demand' : 'always'} style={{ pointerEvents: 'none' }}><Sheet {...props} /></Canvas>
    </div>
  )
}
