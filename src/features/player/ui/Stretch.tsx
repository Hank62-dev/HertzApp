import { useReducedMotion } from 'motion/react'
import { useEffect, useRef } from 'react'
import { bandsOf } from '../model/bands'
import { readSound } from '../model/engine'
import { usePlayer } from '../model/store'

const NARROWEST = 64
const WIDEST = 150
const REST = { wdth: 100, wght: 800 }
const REACH_PX = 150
const FRAME_MS = 1000 / 40
const MOST_BANDS = 24

/**
 * Words whose letters are the bars of an equaliser: each one widens with its own frequency.
 * The letters of a word share its width, so a loud one squeezes its neighbours and the line keeps its length.
 * While nothing plays, they widen under the pointer.
 */
export function Stretch({ text }: { text: string }) {
  const still = useReducedMotion()
  const playing = usePlayer((s) => s.playing)
  const box = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const element = box.current!
    if (still) return
    const words = [...element.children].map((word) => [...word.children].map((letter) => ({ element: letter as HTMLElement, now: 0 })))
    const count = Math.min(MOST_BANDS, Math.max(...words.map((w) => w.length)))
    const pointer = { x: 0, y: 0, over: false }
    let frame = 0
    let last = 0
    let visible = true

    const draw = (time: number) => {
      frame = 0
      if (!visible) return
      if (time - last < FRAME_MS) { frame = requestAnimationFrame(draw); return }
      last = time
      const sound = playing ? readSound() : null
      const bands = sound && bandsOf(sound, count)
      let moving = playing || pointer.over
      for (const word of words) {
        const wanted = word.map((letter, i) => {
          if (bands) return bands[i % count]! ** 1.5 * 1.7
          if (!pointer.over) return 0
          const rect = letter.element.getBoundingClientRect()
          return Math.exp(-(((rect.left + rect.width / 2 - pointer.x) / REACH_PX) ** 2) - ((rect.top + rect.height / 2 - pointer.y) / REACH_PX) ** 2)
        })
        const mean = wanted.reduce((sum, v) => sum + v, 0) / wanted.length
        word.forEach((letter, i) => {
          letter.now += (wanted[i]! - mean - letter.now) * 0.24
          if (Math.abs(letter.now) > 0.004) moving = true
        })
      }
      // Reading is done, so writing does not force the layout again for every letter.
      for (const word of words) for (const { element: letter, now } of word) {
        const wdth = Math.min(WIDEST, Math.max(NARROWEST, REST.wdth + now * 115))
        const wght = Math.min(900, Math.max(400, REST.wght + now * 420))
        letter.style.fontVariationSettings = `'wdth' ${wdth.toFixed(1)}, 'wght' ${wght.toFixed(0)}`
      }
      if (moving) frame = requestAnimationFrame(draw)
    }
    const wake = () => { if (!frame) frame = requestAnimationFrame(draw) }
    const follow = (e: PointerEvent) => { if (e.pointerType === 'mouse') { Object.assign(pointer, { x: e.clientX, y: e.clientY, over: true }); wake() } }
    const leave = () => { pointer.over = false; wake() }
    const observer = new IntersectionObserver(([entry]) => { visible = entry!.isIntersecting; if (visible) wake() })
    observer.observe(element)
    element.addEventListener('pointermove', follow)
    element.addEventListener('pointerleave', leave)
    wake()
    return () => { cancelAnimationFrame(frame); observer.disconnect(); element.removeEventListener('pointermove', follow); element.removeEventListener('pointerleave', leave) }
  }, [text, playing, still])

  return (
    <>
      <span className="sr-only">{text}</span>
      <span ref={box} aria-hidden key={text}>
        {text.split(' ').map((word, w) => <span key={w} className="mr-[0.32em] inline-block max-w-full">{[...word].map((letter, i) => <span key={i} className="inline-block">{letter}</span>)}</span>)}
      </span>
    </>
  )
}
