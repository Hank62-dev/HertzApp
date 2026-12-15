import { Pause, Play, Repeat, Repeat1, Shuffle, SkipBack, SkipForward } from 'lucide-react'
import { cn } from 'cn'
import { usePlayer } from '@/features/player'
import { Button } from '@/shared/ui/button'

const REPEAT_LABEL = { off: 'Lặp lại: tắt', all: 'Lặp lại: cả hàng đợi', one: 'Lặp lại: bài này' }

export function Transport({ large = false }: { large?: boolean }) {
  const { playing, shuffle, repeat, toggle, next, previous, toggleShuffle, cycleRepeat } = usePlayer()
  const disabled = usePlayer((s) => s.queue.index < 0)
  return (
    <div className="flex items-center justify-center gap-1">
      <Button variant="ghost" size="icon" aria-label="Trộn bài" aria-pressed={shuffle} className={cn(!shuffle && 'opacity-65')} onClick={toggleShuffle}><Shuffle className="size-5" /></Button>
      <Button variant="ghost" size="icon" aria-label="Bài trước" disabled={disabled} onClick={previous}><SkipBack className="size-5 fill-current" /></Button>
      <Button size="icon" aria-label={playing ? 'Tạm dừng' : 'Phát'} disabled={disabled} className={cn('mx-1 rounded-full', large && 'size-16')} onClick={toggle}>
        {playing ? <Pause className={cn('fill-current', large ? 'size-7' : 'size-5')} /> : <Play className={cn('translate-x-px fill-current', large ? 'size-7' : 'size-5')} />}
      </Button>
      <Button variant="ghost" size="icon" aria-label="Bài sau" disabled={disabled} onClick={next}><SkipForward className="size-5 fill-current" /></Button>
      <Button variant="ghost" size="icon" aria-label={REPEAT_LABEL[repeat]} className={cn(repeat === 'off' && 'opacity-65')} onClick={cycleRepeat}>{repeat === 'one' ? <Repeat1 className="size-5" /> : <Repeat className="size-5" />}</Button>
    </div>
  )
}
