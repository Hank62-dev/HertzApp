import { cn } from 'cn'
import { Reorder, useDragControls } from 'motion/react'
import { useRef } from 'react'
import { Cover } from '@/entities/track'
import { LikeButton } from '@/features/library'
import { currentTrack, Stretch, usePlayer, type Entry } from '@/features/player'
import { Button } from '@/shared/ui/button'
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from '@/shared/ui/dialog'
import { IconClose, IconGrip } from '@/shared/ui/icons'
import { useLook } from '../model/look'
import { Hertz, type HertzHandle } from './Hertz'
import { LookPicker } from './LookPicker'
import { Progress } from './Progress'
import { Transport } from './Transport'
import { Visual } from './Visual'

function Upcoming({ entry, onMove }: { entry: Entry; onMove: (by: number) => void }) {
  const drag = useDragControls()
  const { jumpTo, remove } = usePlayer.getState()
  return (
    <Reorder.Item value={entry} dragListener={false} dragControls={drag} className="group flex items-center gap-2 bg-ink">
      <button type="button" aria-label={`Di chuyển ${entry.track.title} bằng phím mũi tên lên, xuống`} className="grid h-12 w-8 cursor-grab touch-none place-items-center active:cursor-grabbing"
        onPointerDown={(e) => drag.start(e)} onKeyDown={(e) => { const by = { ArrowUp: -1, ArrowDown: 1 }[e.key]; if (by) { e.preventDefault(); onMove(by) } }}><IconGrip className="size-4 opacity-70" /></button>
      <button type="button" onClick={() => jumpTo(entry.key)} className="flex min-w-0 flex-1 items-center gap-4 py-2 text-left">
        <Cover picture={entry.track.cover} size="small" className="size-12 transition-transform duration-500 ease-out group-hover:scale-110 group-hover:-rotate-6" />
        <span className="min-w-0"><span className="sr-only">Phát </span><span className="wide block truncate pb-1 text-lg transition-[font-stretch] duration-500 ease-out [font-stretch:88%] group-hover:[font-stretch:108%]">{entry.track.title}</span><span className="block truncate text-sm text-muted-foreground">{entry.track.artist.name}</span></span>
      </button>
      <Button variant="ghost" size="icon" aria-label={`Xóa ${entry.track.title} khỏi hàng đợi`} onClick={() => remove(entry.key)}><IconClose className="size-4" /></Button>
    </Reorder.Item>
  )
}

/** The picture filling the screen, with the queue beside it. */
export function NowPlaying({ open, onOpenChange, hue }: { open: boolean; onOpenChange: (open: boolean) => void; hue: number }) {
  const track = usePlayer(currentTrack)
  const queue = usePlayer((s) => s.queue)
  const reorder = usePlayer((s) => s.reorderUpcoming)
  const look = useLook((s) => s.look)
  const hertz = useRef<HertzHandle>(null)
  if (!track) return null
  const upcoming = queue.entries.slice(queue.index + 1)
  function move(index: number, by: number) {
    const to = index + by
    if (to < 0 || to >= upcoming.length) return
    reorder(upcoming.toSpliced(index, 1).toSpliced(to, 0, upcoming[index]!))
  }
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent showCloseButton={false} className="on-dark inset-0 top-0 left-0 block h-dvh w-screen max-w-none translate-x-0 translate-y-0 overflow-y-auto border-0 bg-ink p-0 sm:max-w-none lg:overflow-hidden">
        <DialogClose asChild><Button size="icon" aria-label="Đóng" className="fixed top-4 right-4 z-20 size-14 rounded-full"><IconClose className="size-6" /></Button></DialogClose>
        <div className="grid grid-cols-[minmax(0,1fr)] lg:h-full lg:grid-cols-[minmax(0,1fr)_27rem]">
          <div className="flex min-h-dvh flex-col lg:min-h-0">
            <div className={cn('relative min-h-[36dvh] flex-1 overflow-hidden', look === 'sand' ? 'stage' : 'bg-ground')}>
              <div className="absolute inset-0"><Visual track={track} hue={hue} tilt={0.98} onHertz={(value) => hertz.current?.show(value)} /></div>
            </div>
            <div className="w-full px-5 pt-4 pb-5 sm:px-8">
              <div className="flex flex-wrap items-center justify-between gap-x-8"><LookPicker className="-mx-2 flex w-[21rem] justify-between" /><span className="hidden sm:block"><Hertz ref={hertz} /></span></div>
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
          <section aria-label="Hàng đợi" className="min-w-0 border-l-3 border-ground/40 p-5 lg:overflow-y-auto lg:pt-24">
            <h2 className="mb-5 text-4xl text-sand">Phát tiếp theo</h2>
            {upcoming.length === 0 ? <p className="text-muted-foreground">Hàng đợi đang trống. Ở bất kỳ danh sách nào, chọn “Thêm vào hàng đợi” để thêm bài.</p> : (
              <Reorder.Group axis="y" values={upcoming} onReorder={reorder} className="grid grid-cols-[minmax(0,1fr)] gap-1">
                {upcoming.map((entry, i) => <Upcoming key={entry.key} entry={entry} onMove={(by) => move(i, by)} />)}
              </Reorder.Group>
            )}
          </section>
        </div>
      </DialogContent>
    </Dialog>
  )
}
