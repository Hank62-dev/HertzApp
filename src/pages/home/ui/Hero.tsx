import { Pause, Play } from 'lucide-react'
import { useRef } from 'react'
import { usePlayer } from '@/features/player'
import { Button } from '@/shared/ui/button'
import { Hertz, Plate, useStage, type HertzHandle } from '@/widgets/player'

export function Hero() {
  const { featured, hue, covered } = useStage()
  const hertz = useRef<HertzHandle>(null)
  const { playing, queue, toggle, play } = usePlayer()
  const chosen = queue.index >= 0
  return (
    <section className="stage on-dark relative isolate overflow-hidden">
      <div className="mx-auto grid max-w-7xl lg:min-h-[36rem] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)]">
        <div className="relative z-10 flex flex-col justify-center px-4 pt-10 sm:px-8 lg:py-16">
          <h1 className="text-5xl leading-[1.08] font-bold sm:text-6xl">Nhìn thấy tiếng nhạc</h1>
          <p className="mt-5 max-w-[42ch] text-lg text-muted-foreground">Rắc cát lên một tấm kim loại đang rung, cát sẽ dồn về những chỗ đứng yên. Mỗi tần số vẽ ra một hình khác nhau.</p>
          {featured && (
            <div className="mt-8 flex items-center gap-4">
              <Button size="lg" className="shrink-0" onClick={() => (chosen ? toggle() : play([featured]))}>{chosen && playing ? <><Pause className="fill-current" />Tạm dừng</> : <><Play className="fill-current" />Phát</>}</Button>
              <p className="min-w-0"><span className="block truncate font-semibold">{featured.title}</span><span className="block truncate text-muted-foreground">{featured.artist.name}</span></p>
            </div>
          )}
        </div>
        <div className="relative h-[22rem] sm:h-[28rem] lg:h-auto">
          <div className="absolute inset-x-0 top-0 bottom-14 sm:bottom-20 lg:-left-16">{featured && <Plate track={featured} hue={hue} paused={covered} onHertz={(value) => hertz.current?.show(value)} />}</div>
          {featured && <div className="absolute right-4 bottom-4 sm:right-8 sm:bottom-6"><Hertz ref={hertz} /></div>}
        </div>
      </div>
    </section>
  )
}
