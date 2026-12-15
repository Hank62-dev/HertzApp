import { Maximize2, Pause, Play, Volume2, VolumeX } from 'lucide-react'
import { Cover } from '@/entities/track'
import { LikeButton } from '@/features/library'
import { currentTrack, usePlayer } from '@/features/player'
import { Button } from '@/shared/ui/button'
import { Slider } from '@/shared/ui/slider'
import { Progress } from './Progress'
import { Transport } from './Transport'

export function PlayerBar({ onExpand }: { onExpand: () => void }) {
  const track = usePlayer(currentTrack)
  const { playing, toggle, volume, muted, setVolume, toggleMute, time, duration } = usePlayer()
  if (!track) return null
  return (
    <section aria-label="Trình phát" className="on-dark relative bg-ink">
      <div aria-hidden className="absolute inset-x-0 top-0 h-0.5 origin-left bg-sand md:hidden" style={{ transform: `scaleX(${duration ? time / duration : 0})` }} />
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-3 py-2 md:grid-cols-[minmax(0,1fr)_minmax(20rem,1.4fr)_minmax(0,1fr)] md:px-5 md:py-3">
        <div className="flex min-w-0 items-center gap-1">
          <button type="button" onClick={onExpand} className="flex min-w-0 items-center gap-3 rounded-md text-left">
            <Cover picture={track.cover} size="small" className="size-12 rounded-md md:size-14" />
            <span className="min-w-0"><span className="sr-only">Mở mặt cát. Đang chọn </span><span className="block truncate font-semibold">{track.title}</span><span className="block truncate text-sm text-muted-foreground">{track.artist.name}</span></span>
          </button>
          <LikeButton track={track} className="hidden sm:inline-flex" />
        </div>
        <div className="hidden md:block"><Transport /><Progress /></div>
        <div className="flex items-center justify-end gap-1">
          <Button size="icon" className="rounded-full md:hidden" aria-label={playing ? 'Tạm dừng' : 'Phát'} onClick={toggle}>{playing ? <Pause className="size-5 fill-current" /> : <Play className="size-5 fill-current" />}</Button>
          <Button variant="ghost" size="icon" className="hidden md:inline-flex" aria-label="Tắt tiếng" aria-pressed={muted} onClick={toggleMute}>{muted || volume === 0 ? <VolumeX className="size-5" /> : <Volume2 className="size-5" />}</Button>
          <Slider aria-label="Âm lượng" valueText={`${Math.round(volume * 100)}%`} value={[muted ? 0 : volume]} max={1} step={0.02} onValueChange={([v]) => setVolume(v!)} className="hidden w-28 py-3 md:flex" />
          <Button variant="ghost" size="icon" className="hidden md:inline-flex" aria-label="Mở mặt cát và hàng đợi" onClick={onExpand}><Maximize2 className="size-5" /></Button>
        </div>
      </div>
    </section>
  )
}
