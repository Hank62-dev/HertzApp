import { Cover } from '@/entities/track'
import { LikeButton } from '@/features/library'
import { currentTrack, usePlayer } from '@/features/player'
import { Button } from '@/shared/ui/button'
import { IconExpand, IconMute, IconPause, IconPlay, IconSound } from '@/shared/ui/icons'
import { Slider } from '@/shared/ui/slider'
import { Progress } from './Progress'
import { Transport } from './Transport'

export function PlayerBar({ onExpand }: { onExpand: () => void }) {
  const track = usePlayer(currentTrack)
  const { playing, toggle, volume, muted, setVolume, toggleMute, time, duration } = usePlayer()
  if (!track) return <section aria-label="Trình phát" className="on-dark hidden h-24 items-center justify-center bg-ink md:flex"><p className="text-muted-foreground">Chọn một bài để nghe.</p></section>
  return (
    <section aria-label="Trình phát" className="on-dark relative bg-ink">
      <div aria-hidden className="absolute inset-x-0 top-0 h-1 origin-left bg-sand md:hidden" style={{ transform: `scaleX(${duration ? time / duration : 0})` }} />
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-3 py-2 md:grid-cols-[minmax(0,1fr)_minmax(20rem,1.4fr)_minmax(0,1fr)] md:h-24 md:px-4 md:py-0">
        <div className="flex min-w-0 items-center gap-1">
          <button type="button" onClick={onExpand} className="flex min-w-0 items-center group gap-4 text-left">
            <Cover picture={track.cover} size="small" className="size-12 transition-transform duration-500 ease-out group-hover:scale-110 group-hover:-rotate-6 md:size-16" />
            <span className="min-w-0"><span className="sr-only">Mở màn hình phát. Đang chọn </span><span className="wide block truncate pb-1 text-lg md:text-xl">{track.title}</span><span className="block truncate text-sm text-muted-foreground">{track.artist.name}</span></span>
          </button>
          <LikeButton track={track} className="hidden sm:inline-flex" />
        </div>
        <div className="hidden md:block"><Transport /><div className="-mt-1"><Progress /></div></div>
        <div className="flex items-center justify-end gap-1">
          <Button size="icon" className="rounded-full md:hidden" aria-label={playing ? 'Tạm dừng' : 'Phát'} onClick={toggle}>{playing ? <IconPause className="size-5" /> : <IconPlay className="size-5" />}</Button>
          <Button variant="ghost" size="icon" className="hidden md:inline-flex" aria-label="Tắt tiếng" aria-pressed={muted} onClick={toggleMute}>{muted || volume === 0 ? <IconMute className="size-5" /> : <IconSound className="size-5" />}</Button>
          <Slider aria-label="Âm lượng" valueText={`${Math.round(volume * 100)}%`} value={[muted ? 0 : volume]} max={1} step={0.02} onValueChange={([v]) => setVolume(v!)} className="hidden w-28 py-3 md:flex" />
          <Button variant="ghost" size="icon" className="hidden md:inline-flex" aria-label="Mở màn hình phát và hàng đợi" onClick={onExpand}><IconExpand className="size-5" /></Button>
        </div>
      </div>
    </section>
  )
}
