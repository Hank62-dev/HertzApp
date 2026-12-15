import { cn } from 'cn'
import { useEffect, useRef } from 'react'
import { toast } from 'sonner'
import { create } from 'zustand'
import { videoOf } from '@/entities/track'
import { currentTrack, usePlayer } from '../model/store'
import { startVideoEngine } from '../model/video-engine'

const useSlot = create<{ slot: HTMLElement | null }>(() => ({ slot: null }))
const register = (slot: HTMLElement | null) => useSlot.setState({ slot })
/** A place for the video to sit. Without one, it floats above the player bar. */
export function VideoSlot({ className }: { className?: string }) {
  return <div ref={register} className={className} />
}

/**
 * The one YouTube player. Moving it in the page would reload it, so it stays here and is laid over the slot instead.
 * YouTube asks for at least 200 by 200 pixels, always visible while it plays, with nothing on top.
 */
export function VideoScreen() {
  const box = useRef<HTMLDivElement>(null)
  const host = useRef<HTMLDivElement>(null)
  const slot = useSlot((s) => s.slot)
  const playing = usePlayer((s) => s.playing)
  const isVideo = usePlayer((s) => videoOf(currentTrack(s)) !== null)
  useEffect(() => startVideoEngine(host.current!, { onFailure: (title) => toast.error(`YouTube không cho phát “${title}” ở đây.`) }), [])

  useEffect(() => {
    const element = box.current!
    if (!slot) return
    let frame = 0
    // Stops at the top edge, so the video stays in sight while the words below are read.
    const follow = () => {
      const { left, top, width, height } = slot.getBoundingClientRect()
      Object.assign(element.style, { left: `${left}px`, top: `${Math.max(top, 0)}px`, width: `${width}px`, height: `${height}px`, right: 'auto', bottom: 'auto' })
      frame = requestAnimationFrame(follow)
    }
    follow()
    return () => { cancelAnimationFrame(frame); element.removeAttribute('style') }
  }, [slot])

  const shown = isVideo && (playing || slot !== null)
  return (
    <div ref={box} className={cn('pointer-events-auto fixed right-3 bottom-[calc(8.75rem+env(safe-area-inset-bottom))] h-50 w-[min(22.25rem,calc(100vw-1.5rem))] bg-ink shadow-[0_0_0_4px_var(--ink)] md:right-8 md:bottom-35 md:h-54 md:w-96', slot ? 'z-60' : 'z-20 transition-[translate,visibility] duration-500 ease-out', !shown && 'invisible translate-x-[120%]')}>
      <div ref={host} className="size-full" />
    </div>
  )
}
