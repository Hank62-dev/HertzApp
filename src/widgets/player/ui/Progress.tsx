import { useState } from 'react'
import { usePlayer, VibratingString } from '@/features/player'
import { formatTime } from '@/shared/lib/format'
import { Slider } from '@/shared/ui/slider'

export function Progress() {
  const { time, duration, seekTo } = usePlayer()
  // While dragging, the thumb follows the hand and not the music.
  const [dragged, setDragged] = useState<number | null>(null)
  const shown = Math.min(dragged ?? time, duration)
  return (
    <div className="flex w-full items-center gap-3 text-sm tabular-nums">
      <span className="w-11 text-right">{formatTime(shown)}</span>
      <Slider aria-label="Vị trí trong bài" valueText={`${formatTime(shown)} trên ${formatTime(duration)}`} value={[shown]} max={Math.max(duration, 1)} step={1} string={<VibratingString played={duration ? shown / duration : 0} />} disabled={duration === 0}
        onValueChange={([v]) => setDragged(v!)} onValueCommit={([v]) => { seekTo(v!); setDragged(null) }} className="py-1" />
      <span className="w-11">{formatTime(duration)}</span>
    </div>
  )
}
