import { useReducedMotion } from 'motion/react'
import { useEffect, useRef } from 'react'
import { bandsOf } from '../model/bands'
import { readSound } from '../model/engine'
import { usePlayer } from '../model/store'

const HARMONICS = 7
const STEP_PX = 3
/** What has been played is a string that vibrates with the music: each band drives one of its harmonics. */
export function VibratingString({ played }: { played: number }) {
  const still = useReducedMotion()
  const playing = usePlayer((s) => s.playing)
  const canvas = useRef<HTMLCanvasElement>(null)
  const at = useRef(played)
  const redraw = useRef<() => void>(null)
  useEffect(() => { at.current = played; redraw.current?.() }, [played])

  useEffect(() => {
    const element = canvas.current!
    const context = element.getContext('2d')!
    const levels = new Array<number>(HARMONICS).fill(0)
    let frame = 0
    const draw = (time: number) => {
      const scale = Math.min(2, devicePixelRatio)
      const [width, height] = [element.clientWidth, element.clientHeight]
      if (element.width !== Math.round(width * scale)) { element.width = Math.round(width * scale); element.height = Math.round(height * scale) }
      context.setTransform(scale, 0, 0, scale, 0, 0)
      context.clearRect(0, 0, width, height)
      context.strokeStyle = getComputedStyle(element).color
      const end = width * at.current
      const middle = height / 2
      context.globalAlpha = 0.35
      context.lineWidth = 2
      context.beginPath(); context.moveTo(end, middle); context.lineTo(width, middle); context.stroke()
      const sound = playing && !still ? readSound() : null
      const bands = sound && bandsOf(sound, HARMONICS)
      levels.forEach((level, i) => { levels[i] = level + ((bands?.[i] ?? 0) - level) * 0.2 })
      context.globalAlpha = 1
      context.lineWidth = 3
      context.lineJoin = 'round'
      context.beginPath(); context.moveTo(0, middle)
      for (let x = STEP_PX; x < end; x += STEP_PX) {
        let y = 0
        for (let i = 0; i < HARMONICS; i++) y += (levels[i]! / (1 + i * 0.35)) * Math.sin(((i + 1) * 2 - 1) * Math.PI * (x / end)) * Math.sin(time * 0.004 * (i + 1.6))
        context.lineTo(x, middle + Math.max(-1, Math.min(1, y * 0.7)) * (middle - 3))
      }
      context.lineTo(end, middle); context.stroke()
    }
    const loop = (time: number) => { draw(time); frame = requestAnimationFrame(loop) }
    redraw.current = () => { if (!frame) draw(0) }
    if (playing && !still) frame = requestAnimationFrame(loop)
    else draw(0)
    const observer = new ResizeObserver(() => redraw.current?.())
    observer.observe(element)
    return () => { cancelAnimationFrame(frame); frame = 0; observer.disconnect() }
  }, [playing, still])
  return <canvas ref={canvas} aria-hidden className="absolute inset-0 size-full" />
}
