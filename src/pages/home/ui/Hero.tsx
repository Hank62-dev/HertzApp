import { cn } from 'cn'
import { useRef } from 'react'
import { videoOf } from '@/entities/track'
import { Stretch, usePlayer } from '@/features/player'
import { Button } from '@/shared/ui/button'
import { IconPlay } from '@/shared/ui/icons'
import { Hertz, LookPicker, LOOKS, useLook, useStage, Visual, type HertzHandle } from '@/widgets/player'

export function Hero() {
  const { featured, hue, covered } = useStage()
  const hertz = useRef<HertzHandle>(null)
  const { queue, play } = usePlayer()
  const look = useLook((s) => s.look)
  const chosen = queue.index >= 0
  return (
    <section className={cn('relative isolate flex min-h-[min(46rem,calc(100svh-4rem-var(--dock)))] flex-col justify-between overflow-hidden', chosen ? '[--dock:8rem]' : '[--dock:3.75rem]', 'md:[--dock:9.75rem] lg:[--dock:6rem]')}>
      <div className="absolute inset-0 -z-10">
        {featured && (look === 'sand'
          ? <div className="absolute inset-x-0 top-[28%] bottom-16"><Visual track={featured} hue={hue} paused={covered} onHertz={(value) => hertz.current?.show(value)} /></div>
          : <Visual track={featured} hue={hue} fade paused={covered} onHertz={(value) => hertz.current?.show(value)} />)}
      </div>
      <div className="bleed pt-4">
        <h1 className="text-[14cqw] leading-[0.94]! @5xl:text-[min(13.2cqw,27svh)]"><Stretch text="Nhìn thấy tiếng nhạc" /></h1>
        <p className="mt-5 max-w-[34ch] text-lg font-medium text-pretty @2xl:text-xl @5xl:absolute @5xl:top-10 @5xl:right-12 @5xl:mt-0 @5xl:max-w-[20ch]">Mỗi bài hát tự vẽ hình của nó. Bật nhạc lên, rồi đổi kiểu nhìn.</p>
      </div>
      <div className="on-dark relative flex flex-wrap items-center justify-between gap-x-10 gap-y-4 bg-ink p-4 @2xl:mx-8 @2xl:mb-8 @2xl:p-6 @5xl:mx-12">
        {/* Once a track is chosen, the player bar right below says all this. */}
        {!chosen && <div className="flex min-w-0 items-center gap-5">
          <Button size="icon" className="size-18 rounded-full [&_svg]:size-7!" disabled={!featured} aria-label="Phát" onClick={() => featured && play([featured])}><IconPlay className="translate-x-0.5" /></Button>
          <p className="min-w-0"><span className="wide block truncate pb-1 text-2xl @2xl:text-3xl">{featured?.title ?? 'Đang tìm bài'}</span><span className="block truncate text-muted-foreground">{featured?.artist.name}</span></p>
        </div>}
        {!videoOf(featured) && <Hertz ref={hertz} />}
        <div className="w-full @2xl:w-104"><LookPicker className="-mx-2 flex justify-between" /><p className="mt-1 min-h-12 text-sm text-muted-foreground">{LOOKS.find((l) => l.id === look)!.note}</p></div>
      </div>
    </section>
  )
}
