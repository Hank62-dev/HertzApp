import { cn } from 'cn'
import { useRef } from 'react'
import { videoOf } from '@/entities/track'
import { LikeButton } from '@/features/library'
import { currentTrack, Stretch, usePlayer, VideoSlot } from '@/features/player'
import { Button } from '@/shared/ui/button'
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from '@/shared/ui/dialog'
import { IconClose } from '@/shared/ui/icons'
import { useLook } from '../model/look'
import { Hertz, type HertzHandle } from './Hertz'
import { LookPicker } from './LookPicker'
import { Progress } from './Progress'
import { SideView } from './SideView'
import { Transport } from './Transport'
import { Visual } from './Visual'

/** The picture filling the screen, with the queue or the words beside it. */
export function NowPlaying({ open, onOpenChange, hue }: { open: boolean; onOpenChange: (open: boolean) => void; hue: number }) {
  const track = usePlayer(currentTrack)
  const look = useLook((s) => s.look)
  const hertz = useRef<HertzHandle>(null)
  if (!track) return null
  const video = videoOf(track)
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent showCloseButton={false} className="on-dark inset-0 top-0 left-0 block h-dvh w-screen max-w-none translate-x-0 translate-y-0 overflow-y-auto border-0 bg-ink p-0 sm:max-w-none lg:overflow-hidden">
        <DialogClose asChild><Button size="icon" aria-label="Đóng" className="fixed top-4 left-4 z-20 size-14 rounded-full"><IconClose className="size-6" /></Button></DialogClose>
        <div className="grid grid-cols-[minmax(0,1fr)] bg-inherit lg:h-full lg:grid-cols-[minmax(0,1fr)_23rem]">
          <div className="flex min-h-dvh flex-col lg:min-h-0">
            <div className={cn('relative min-h-[26dvh] flex-1 overflow-hidden', look === 'sand' ? 'stage' : 'bg-ground')}>
              <div className="absolute inset-0"><Visual track={track} hue={hue} tilt={0.98} onHertz={(value) => hertz.current?.show(value)} /></div>
            </div>
            {/* Beside the picture on a wide screen, under it on a phone. Never over it. */}
            {video && <VideoSlot className="h-[max(12.5rem,56vw)] w-full lg:absolute lg:top-0 lg:right-0 lg:h-52 lg:w-92" />}
            <div className="w-full px-5 pt-4 pb-5 sm:px-8">
              <div className="flex flex-wrap items-center justify-between gap-x-8"><LookPicker className="-mx-2 flex w-[21rem] justify-between" />{!video && <span className="hidden sm:block"><Hertz ref={hertz} /></span>}</div>
              <div className="mt-3 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <DialogTitle className={cn('wide line-clamp-2 pb-1', track.title.length > 22 ? 'text-3xl sm:text-5xl' : 'text-5xl sm:text-7xl')}><Stretch text={track.title} /></DialogTitle>
                  <DialogDescription className="mt-1 truncate text-lg">{track.artist.name}</DialogDescription>
                </div>
                <LikeButton track={track} className="size-15" />
              </div>
              <div className="mt-3"><Progress /></div>
              <div className="mt-2"><Transport large /></div>
            </div>
          </div>
          <SideView track={track} className={cn('border-ground/40 lg:h-auto lg:border-l-3', video ? 'h-[calc(100dvh-max(12.5rem,56vw))] lg:pt-56' : 'h-dvh')} />
        </div>
      </DialogContent>
    </Dialog>
  )
}
