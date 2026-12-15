import { cn } from 'cn'
import { usePlayer } from '@/features/player'
import { Button } from '@/shared/ui/button'
import { IconNext, IconPause, IconPlay, IconPrevious, IconRepeat, IconRepeatOne, IconShuffle } from '@/shared/ui/icons'

const REPEAT_LABEL = { off: 'Lặp lại: tắt', all: 'Lặp lại: cả hàng đợi', one: 'Lặp lại: bài này' }

export function Transport({ large = false }: { large?: boolean }) {
  const { playing, shuffle, repeat, toggle, next, previous, toggleShuffle, cycleRepeat } = usePlayer()
  const disabled = usePlayer((s) => s.queue.index < 0)
  return (
    <div className="flex items-center justify-center gap-1">
      <Button variant="ghost" size="icon" aria-label="Trộn bài" aria-pressed={shuffle} className={cn(!shuffle && 'opacity-65')} onClick={toggleShuffle}><IconShuffle className="size-5" /></Button>
      <Button variant="ghost" size="icon" aria-label="Bài trước" disabled={disabled} onClick={previous}><IconPrevious className="size-5" /></Button>
      <Button size="icon" aria-label={playing ? 'Tạm dừng' : 'Phát'} disabled={disabled} className={cn('mx-1 rounded-full', large && 'size-18')} onClick={toggle}>
        {playing ? <IconPause className={cn(large ? 'size-7' : 'size-5')} /> : <IconPlay className={cn('translate-x-px', large ? 'size-7' : 'size-5')} />}
      </Button>
      <Button variant="ghost" size="icon" aria-label="Bài sau" disabled={disabled} onClick={next}><IconNext className="size-5" /></Button>
      <Button variant="ghost" size="icon" aria-label={REPEAT_LABEL[repeat]} className={cn(repeat === 'off' && 'opacity-65')} onClick={cycleRepeat}>{repeat === 'one' ? <IconRepeatOne className="size-5" /> : <IconRepeat className="size-5" />}</Button>
    </div>
  )
}
