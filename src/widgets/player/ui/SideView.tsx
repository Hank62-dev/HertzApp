import { cn } from 'cn'
import { Reorder, useDragControls } from 'motion/react'
import { useState } from 'react'
import { Cover, videoOf, type Track } from '@/entities/track'
import { Lyrics } from '@/features/lyrics'
import { usePlayer, type Entry } from '@/features/player'
import { Button } from '@/shared/ui/button'
import { IconClose, IconGrip } from '@/shared/ui/icons'

function Upcoming({ entry, onMove }: { entry: Entry; onMove: (by: number) => void }) {
  const drag = useDragControls()
  const { jumpTo, remove } = usePlayer.getState()
  return (
    <Reorder.Item value={entry} dragListener={false} dragControls={drag} className="group flex items-center gap-1 bg-inherit">
      <button type="button" aria-label={`Di chuyển ${entry.track.title} bằng phím mũi tên lên, xuống`} className="grid h-12 w-7 shrink-0 cursor-grab touch-none place-items-center active:cursor-grabbing"
        onPointerDown={(e) => drag.start(e)} onKeyDown={(e) => { const by = { ArrowUp: -1, ArrowDown: 1 }[e.key]; if (by) { e.preventDefault(); onMove(by) } }}><IconGrip className="size-4 opacity-70" /></button>
      <button type="button" onClick={() => jumpTo(entry.key)} className="flex min-w-0 flex-1 items-center gap-3 py-1.5 text-left">
        <Cover picture={entry.track.cover} size="small" className="size-12 transition-transform duration-500 ease-out group-hover:scale-110 group-hover:-rotate-6" />
        <span className="min-w-0"><span className="sr-only">Phát </span><span className="wide block truncate pb-1 text-base transition-[font-stretch] duration-500 ease-out [font-stretch:88%] group-hover:[font-stretch:104%]">{entry.track.title}</span><span className="block truncate text-sm text-muted-foreground">{entry.track.artist.name}</span></span>
      </button>
      <Button variant="ghost" size="icon" aria-label={`Xóa ${entry.track.title} khỏi hàng đợi`} onClick={() => remove(entry.key)}><IconClose className="size-4" /></Button>
    </Reorder.Item>
  )
}
function Queue() {
  const queue = usePlayer((s) => s.queue)
  const reorder = usePlayer((s) => s.reorderUpcoming)
  const upcoming = queue.entries.slice(queue.index + 1)
  function move(index: number, by: number) {
    const to = index + by
    if (to < 0 || to >= upcoming.length) return
    reorder(upcoming.toSpliced(index, 1).toSpliced(to, 0, upcoming[index]!))
  }
  if (upcoming.length === 0) return <p className="text-muted-foreground">Hàng đợi đang trống. Ở bất kỳ danh sách nào, chọn “Thêm vào hàng đợi” để thêm bài.</p>
  return (
    <Reorder.Group axis="y" values={upcoming} onReorder={reorder} className="grid grid-cols-[minmax(0,1fr)] bg-inherit">
      {upcoming.map((entry, i) => <Upcoming key={entry.key} entry={entry} onMove={(by) => move(i, by)} />)}
    </Reorder.Group>
  )
}
/** Keeps the clock to itself, so the rest of the screen does not re-render with it. */
function LyricsInTime({ track }: { track: Track }) {
  const { time, duration, seekTo } = usePlayer()
  return <Lyrics track={track} time={time} duration={duration} onSeek={seekTo} />
}

/** The words of the current track, or what plays after it. */
export function SideView({ track, className }: { track: Track; className?: string }) {
  const [side, setSide] = useState<'queue' | 'lyrics' | null>(null)
  // Few tracks on Audius have words, and most songs on YouTube do.
  const shown = side ?? (videoOf(track) ? 'lyrics' : 'queue')
  return (
    <section aria-label={shown === 'queue' ? 'Hàng đợi' : 'Lời bài hát'} className={cn('flex min-h-0 min-w-0 flex-col bg-inherit p-4', className)}>
      <div role="group" aria-label="Xem gì" className="mb-3 flex gap-5 text-sand">
        <button type="button" aria-pressed={shown === 'lyrics'} onClick={() => setSide('lyrics')} className="squeeze h-11 text-2xl">Lời</button>
        <button type="button" aria-pressed={shown === 'queue'} onClick={() => setSide('queue')} className="squeeze h-11 text-2xl">Tiếp theo</button>
      </div>
      <div className={cn('min-h-0 flex-1 bg-inherit', shown === 'queue' && 'overflow-y-auto [scrollbar-width:thin]')}>{shown === 'lyrics' ? <LyricsInTime track={track} /> : <Queue />}</div>
    </section>
  )
}
