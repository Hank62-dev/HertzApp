import { GripVertical, X } from 'lucide-react'
import { Reorder, useDragControls } from 'motion/react'
import { useRef } from 'react'
import { Cover } from '@/entities/track'
import { LikeButton } from '@/features/library'
import { currentTrack, usePlayer, type Entry } from '@/features/player'
import { Button } from '@/shared/ui/button'
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from '@/shared/ui/dialog'
import { Hertz, type HertzHandle } from './Hertz'
import { Plate } from './Plate'
import { Progress } from './Progress'
import { Transport } from './Transport'

function Upcoming({ entry, onMove }: { entry: Entry; onMove: (by: number) => void }) {
  const drag = useDragControls()
  const { jumpTo, remove } = usePlayer.getState()
  return (
    <Reorder.Item value={entry} dragListener={false} dragControls={drag} className="flex items-center gap-2 rounded-lg hover:bg-white/10">
      <button type="button" aria-label={`Di chuyển ${entry.track.title} bằng phím mũi tên lên, xuống`} className="grid h-11 w-8 cursor-grab touch-none place-items-center rounded-md active:cursor-grabbing"
        onPointerDown={(e) => drag.start(e)} onKeyDown={(e) => { const by = { ArrowUp: -1, ArrowDown: 1 }[e.key]; if (by) { e.preventDefault(); onMove(by) } }}><GripVertical className="size-4 opacity-70" /></button>
      <button type="button" onClick={() => jumpTo(entry.key)} className="flex min-w-0 flex-1 items-center gap-3 rounded-md py-1.5 text-left">
        <Cover picture={entry.track.cover} size="small" className="size-11 rounded-md" />
        <span className="min-w-0"><span className="sr-only">Phát </span><span className="block truncate font-medium">{entry.track.title}</span><span className="block truncate text-sm text-muted-foreground">{entry.track.artist.name}</span></span>
      </button>
      <Button variant="ghost" size="icon" aria-label={`Xóa ${entry.track.title} khỏi hàng đợi`} onClick={() => remove(entry.key)}><X className="size-4" /></Button>
    </Reorder.Item>
  )
}

/** The plate filling the screen, with the queue beside it. */
export function NowPlaying({ open, onOpenChange, hue }: { open: boolean; onOpenChange: (open: boolean) => void; hue: number }) {
  const track = usePlayer(currentTrack)
  const queue = usePlayer((s) => s.queue)
  const reorder = usePlayer((s) => s.reorderUpcoming)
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
      <DialogContent showCloseButton={false} className="on-dark stage inset-0 top-0 left-0 block h-dvh w-screen max-w-none translate-x-0 translate-y-0 overflow-y-auto rounded-none border-0 p-0 sm:max-w-none lg:overflow-hidden">
        <DialogClose asChild><Button variant="ghost" size="icon" aria-label="Đóng" className="fixed top-4 right-4 z-20"><X className="size-6" /></Button></DialogClose>
        <div className="grid grid-cols-[minmax(0,1fr)] lg:h-full lg:grid-cols-[minmax(0,1fr)_26rem]">
          <div className="flex min-h-[78dvh] flex-col lg:min-h-0">
            <div className="relative min-h-[42dvh] flex-1">
              <div className="absolute inset-0"><Plate track={track} hue={hue} tilt={0.98} onHertz={(value) => hertz.current?.show(value)} /></div>
              <div className="absolute top-5 left-5 sm:top-8 sm:left-8"><Hertz ref={hertz} /></div>
            </div>
            <div className="mx-auto w-full max-w-3xl px-5 pb-8">
              <div className="flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <DialogTitle className="wide truncate text-2xl leading-tight font-bold sm:text-3xl">{track.title}</DialogTitle>
                  <DialogDescription className="mt-1 truncate text-base">{track.artist.name}</DialogDescription>
                </div>
                <LikeButton track={track} />
              </div>
              <div className="mt-3"><Progress /></div>
              <div className="mt-2"><Transport large /></div>
            </div>
          </div>
          <section aria-label="Hàng đợi" className="min-w-0 bg-black/25 p-5 lg:overflow-y-auto lg:pt-20">
            <h2 className="mb-3 text-xl font-bold">Phát tiếp theo</h2>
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
