import { cn } from 'cn'
import { useEffect, useRef, useState } from 'react'
import { toast } from 'sonner'
import { create } from 'zustand'
import { videoOf } from '@/entities/track'
import { currentEntry, currentTrack, usePlayer } from '../model/store'
import { startVideoEngine } from '../model/video-engine'

const useSlot = create<{ slots: HTMLElement[] }>(() => ({ slots: [] }))
function register(slot: HTMLElement | null) {
  if (!slot) return
  useSlot.setState(({ slots }) => ({ slots: [...slots, slot] }))
  return () => useSlot.setState(({ slots }) => ({ slots: slots.filter((s) => s !== slot) }))
}
/** A place for the video to sit. The newest one wins. Without any, it floats above the player bar. */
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
  const slot = useSlot((s) => s.slots.at(-1) ?? null)
  const playing = usePlayer((s) => s.playing)
  const isVideo = usePlayer((s) => videoOf(currentTrack(s)) !== null)
  const [loadedKey, setLoadedKey] = useState<string | null>(null)
  const loaded = usePlayer((s) => loadedKey !== null && currentEntry(s)?.key === loadedKey)
  useEffect(() => startVideoEngine(host.current!, { onLoad: setLoadedKey, onFailure: (title) => toast.error(`YouTube không cho phát “${title}” ở đây.`) }), [])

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

  // Until it has loaded, the artwork underneath says more than a black box.
  const shown = isVideo && loaded && (playing || slot !== null)
  return (
    <div ref={box} className={cn('pointer-events-auto fixed right-3 bottom-[calc(8.75rem+env(safe-area-inset-bottom))] lg:bottom-28 h-50 w-[min(22.25rem,calc(100vw-1.5rem))] bg-ink md:right-6 md:bottom-42 md:h-54 md:w-96', slot ? (slot.closest('[role=dialog]') ? 'z-60' : 'z-20') : 'z-20 transition-[translate,visibility] duration-500 ease-out', !shown && 'invisible translate-x-[120%]')}>
      <div ref={host} className="size-full" />
    </div>
  )
}
