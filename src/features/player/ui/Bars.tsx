import { useReducedMotion } from 'motion/react'
import { useEffect, useRef } from 'react'
import { bandsOf } from '../model/bands'
import { readSound } from '../model/engine'

const BARS = 4
/** Four bars that follow the music, or sway when it cannot be read. Shown only next to the track that is playing. */
export function Bars({ className }: { className?: string }) {
  const still = useReducedMotion()
  const shape = useRef<SVGSVGElement>(null)
  useEffect(() => {
    if (still) return
    let frame = 0
    const draw = (time: number) => {
      const sound = readSound()
      const bands = sound && bandsOf(sound, BARS)
      for (const [i, bar] of [...shape.current!.children].entries()) (bar as SVGRectElement).style.transform = `scaleY(${(0.15 + 0.85 * (bands?.[i] ?? 0.4 + 0.3 * Math.sin(time / 260 + i * 1.4))).toFixed(3)})`
      frame = requestAnimationFrame(draw)
    }
    frame = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(frame)
  }, [still])
  return <svg ref={shape} viewBox="0 0 22 22" fill="currentColor" aria-hidden className={className}>{Array.from({ length: BARS }, (_, i) => <rect key={i} x={i * 6} width="4" height="22" className="origin-bottom scale-y-50 transition-transform duration-75" />)}</svg>
}
