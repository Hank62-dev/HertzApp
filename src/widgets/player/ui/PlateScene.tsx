import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useReducedMotion } from 'motion/react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { BufferAttribute, BufferGeometry, Color, MathUtils, Vector3, type Group, type ShaderMaterial } from 'three'
import { readSound, usePlayer } from '@/features/player'
import { oklch } from '@/shared/lib/color'
import { analyse, FIGURES, figureFor, figureOf } from '../model/figures'
import { sandFragment, sandVertex } from './sand.glsl'

const GRAINS = 46_000
const CHANGE_S = 1.1
/** A figure holds at least this long, otherwise the sand never settles. */
const HOLD_S = 1.7
const READ_EVERY_S = 0.12

const uniformsFor = (figure: number) => ({ uFrom: { value: new Vector3(...FIGURES[figure]!) }, uTo: { value: new Vector3(...FIGURES[figure]!) }, uBlend: { value: 1 }, uLevel: { value: 0 }, uTime: { value: 0 }, uSize: { value: 12 }, uSand: { value: new Color('#ffffff') } })

interface Props { trackId: string; hue: number; tilt: number; paused: boolean; onHertz?: (hertz: number | null) => void }

function Plate({ trackId, hue, tilt, onHertz }: Omit<Props, 'paused'>) {
  const still = useReducedMotion() ?? false
  const group = useRef<Group>(null)
  const sand = useRef<ShaderMaterial>(null)
  const invalidate = useThree((s) => s.invalidate)
  const resting = figureOf(trackId)
  const [uniforms] = useState(() => uniformsFor(resting))
  const show = useRef({ figure: resting, since: 0, read: 0 })

  const grains = useMemo(() => {
    const spots = new Float32Array(GRAINS * 3)
    const seeds = new Float32Array(GRAINS)
    for (let i = 0; i < GRAINS; i++) {
      // Evenly spread without repeating (R2 sequence).
      spots[i * 3] = ((i * 0.7548776662) % 1) * 2 - 1
      spots[i * 3 + 2] = ((i * 0.5698402909) % 1) * 2 - 1
      seeds[i] = (i * 0.6180339887) % 1
    }
    return new BufferGeometry().setAttribute('position', new BufferAttribute(spots, 3)).setAttribute('seed', new BufferAttribute(seeds, 1))
  }, [])
  useEffect(() => () => grains.dispose(), [grains])
  useEffect(() => invalidate(), [trackId, hue, invalidate])

  useFrame(({ clock, pointer, size, viewport }, rawDelta) => {
    const u = sand.current?.uniforms as ReturnType<typeof uniformsFor> | undefined
    if (!u || !group.current) return
    const delta = Math.min(rawDelta, 0.1)
    const now = clock.elapsedTime
    const state = show.current
    const { playing } = usePlayer.getState()

    let level = 0
    let wanted = state.figure
    if (playing) {
      const sound = readSound()
      const reading = sound && analyse(sound)
      level = reading?.level ?? 0
      if (reading) wanted = figureFor(reading.hertz)
      if (now - state.read > READ_EVERY_S) { state.read = now; onHertz?.(reading?.hertz ?? null) }
    } else {
      wanted = resting
      if (state.read !== 0) { state.read = 0; onHertz?.(null) }
    }
    if (wanted !== state.figure && u.uBlend.value >= 1 && now - state.since > HOLD_S) {
      u.uFrom.value.copy(u.uTo.value)
      u.uTo.value.set(...FIGURES[wanted]!)
      u.uBlend.value = 0
      Object.assign(state, { figure: wanted, since: now })
    }
    u.uBlend.value = still ? 1 : Math.min(1, u.uBlend.value + delta / CHANGE_S)
    u.uLevel.value = still ? 0 : MathUtils.damp(u.uLevel.value, level, level > u.uLevel.value ? 18 : 5, delta)
    u.uTime.value = now
    u.uSize.value = size.height * viewport.dpr * 0.0105
    const [r, g, b] = oklch(0.93, 0.065, hue)
    u.uSand.value.setRGB(MathUtils.damp(u.uSand.value.r, r, 4, delta), MathUtils.damp(u.uSand.value.g, g, 4, delta), MathUtils.damp(u.uSand.value.b, b, 4, delta))
    if (still) return
    group.current.rotation.y += delta * 0.06
    group.current.rotation.x = MathUtils.damp(group.current.rotation.x, tilt - MathUtils.clamp(pointer.y, -1, 1) * 0.1, 3, delta)
    group.current.rotation.z = MathUtils.damp(group.current.rotation.z, -MathUtils.clamp(pointer.x, -1, 1) * 0.06, 3, delta)
  })

  const metal = useMemo(() => new Color().setRGB(...oklch(0.25, 0.075, hue)), [hue])
  const edge = useMemo(() => new Color().setRGB(...oklch(0.62, 0.11, hue)), [hue])
  return (
    <group ref={group} rotation={[tilt, Math.PI / 4, 0]}>
      <points geometry={grains} frustumCulled={false}>
        <shaderMaterial ref={sand} uniforms={uniforms} vertexShader={sandVertex} fragmentShader={sandFragment} />
      </points>
      <mesh position={[0, -0.02, 0]}><boxGeometry args={[2.06, 0.035, 2.06]} /><meshBasicMaterial color={metal} /></mesh>
      <mesh position={[0, -0.032, 0]}><boxGeometry args={[2.085, 0.035, 2.085]} /><meshBasicMaterial color={edge} /></mesh>
      <mesh position={[0, -0.55, 0]}><cylinderGeometry args={[0.035, 0.035, 1, 20]} /><meshBasicMaterial color={edge} /></mesh>
    </group>
  )
}

export default function PlateScene(props: Props) {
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
      <Canvas resize={{ offsetSize: true }} flat linear dpr={[1, 2]} frameloop={!visible || props.paused ? 'never' : still ? 'demand' : 'always'} camera={{ position: [0, 0, 4.1], fov: 38 }} eventSource={document.body} eventPrefix="client" style={{ pointerEvents: 'none' }}>
        <Plate trackId={props.trackId} hue={props.hue} tilt={props.tilt} onHertz={props.onHertz} />
      </Canvas>
    </div>
  )
}
