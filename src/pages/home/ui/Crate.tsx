import { cn } from 'cn'
import { motion, useMotionTemplate, useReducedMotion, useSpring, useTransform, type MotionValue } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Cover, type Track } from '@/entities/track'
import { LikeButton } from '@/features/library'
import { Bars, currentTrack, Stretch, usePlayer } from '@/features/player'
import { Button } from '@/shared/ui/button'
import { IconLeft, IconPause, IconPlay, IconRight } from '@/shared/ui/icons'

const PER_RECORD_PX = 70
const DEPTH = 6

function Sleeve({ track, index, place, front, onPress }: { track: Track; index: number; place: MotionValue<number>; front: boolean; onPress: () => void }) {
  const from = useTransform(place, (p) => index - p)
  // Behind the front one they stand in a row. In front of it they have been tipped towards you.
  const y = useTransform(from, (d) => (d >= 0 ? -d * 8.5 : Math.min(1, -d) * 62))
  const z = useTransform(from, (d) => (d >= 0 ? -d * 95 : Math.min(1, -d) * 120))
  const lean = useTransform(from, (d) => (d >= 0 ? Math.min(d, 1) * -7 : Math.max(-1, d) * 78))
  const opacity = useTransform(from, [-1, -0.75, DEPTH - 1.5, DEPTH], [0, 1, 1, 0])
  const visibility = useTransform(from, (d): 'visible' | 'hidden' => (d > -1 && d < DEPTH ? 'visible' : 'hidden'))
  const transform = useMotionTemplate`translateY(${y}%) translateZ(${z}px) rotateX(${lean}deg)`
  return (
    <motion.button type="button" tabIndex={front ? 0 : -1} aria-hidden={!front} aria-label={`Phát ${track.title}`} onClick={onPress}
      style={{ transform, opacity, visibility, zIndex: 100 - index }} className="absolute inset-0 origin-bottom shadow-[0_0_0_3px_var(--ink),0_1rem_2.5rem_#00000059]">
      <Cover picture={track.cover} size={front ? 'large' : 'medium'} className="size-full bg-ink text-cream" />
    </motion.button>
  )
}

/** A crate of records to flip through. The one in front says what it is. */
export function Crate({ tracks }: { tracks: Track[] }) {
  const still = useReducedMotion()
  const [index, setIndex] = useState(0)
  const place = useSpring(0, { stiffness: 190, damping: 24 })
  const drag = useRef<{ x: number; from: number; moved: boolean } | null>(null)
  const currentId = usePlayer((s) => currentTrack(s)?.id)
  const playing = usePlayer((s) => s.playing)
  const { play, toggle } = usePlayer.getState()
  const at = Math.min(index, tracks.length - 1)
  useEffect(() => { if (still) place.jump(at); else place.set(at) }, [at, place, still])
  const track = tracks[at]!
  const current = track.id === currentId
  const go = (to: number) => setIndex(Math.min(tracks.length - 1, Math.max(0, to)))
  const press = (i: number) => { if (drag.current?.moved) return; if (i !== at) go(i); else if (current) toggle(); else play(tracks, i) }

  return (
    <div className="grid items-center gap-x-[6cqw] gap-y-8 @3xl:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
      <div className="touch-pan-y px-[6cqw] pt-[clamp(8.5rem,19cqw,17rem)] pb-4 [perspective:1100px] [perspective-origin:50%_-25%] select-none @3xl:pl-0"
        onPointerDown={(e) => { drag.current = { x: e.clientX, from: at, moved: false } }}
        onPointerMove={(e) => { const d = drag.current; if (!d || e.buttons === 0) return; const steps = Math.round((d.x - e.clientX) / PER_RECORD_PX); if (steps) d.moved = true; if (d.moved) go(d.from + steps) }}>
        <div className="relative mx-auto aspect-square w-full max-w-120 cursor-grab [transform-style:preserve-3d] active:cursor-grabbing [&_img]:pointer-events-none">
          {tracks.map((t, i) => <Sleeve key={t.id} track={t} index={i} place={place} front={i === at} onPress={() => press(i)} />)}
        </div>
      </div>
      <div className="min-w-0" aria-live="polite">
        <p className="wide text-[clamp(5rem,13cqw,13rem)] leading-[0.8]! [font-stretch:150%]">{at + 1}</p>
        <h3 className={cn('wide mt-5 line-clamp-3 pb-2 break-words', track.title.length > 26 ? 'text-[clamp(1.9rem,3.6cqw,3.75rem)]' : 'text-[clamp(2.4rem,5.4cqw,5.5rem)]')}><Stretch text={track.title} /></h3>
        <Link to={`/nghe-si/${track.artist.id}`} viewTransition className="text-xl font-semibold underline-offset-4 hover:underline">{track.artist.name}</Link>
        <div className="mt-7 flex flex-wrap items-center gap-2">
          <Button size="lg" onClick={() => (current ? toggle() : play(tracks, at))}>{current && playing ? <><IconPause />Tạm dừng</> : <><IconPlay />Phát</>}</Button>
          <LikeButton track={track} className="size-15" />
          <Button variant="outline" size="icon" className="size-15" aria-label="Đĩa trước" disabled={at === 0} onClick={() => go(at - 1)}><IconLeft /></Button>
          <Button variant="outline" size="icon" className="size-15" aria-label="Đĩa sau" disabled={at === tracks.length - 1} onClick={() => go(at + 1)}><IconRight /></Button>
          {current && playing && <Bars className="ml-3 size-9" />}
        </div>
      </div>
    </div>
  )
}
