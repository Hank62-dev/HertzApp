import { cn } from 'cn'
import { Cover, type Track } from '@/entities/track'
import { Stretch, usePlayer } from '@/features/player'
import type { Picture } from '@/shared/api/picture'
import { counted, formatLength } from '@/shared/lib/format'
import { Button } from '@/shared/ui/button'
import { IconPlay, IconShuffle } from '@/shared/ui/icons'

const seconds = (tracks: Track[]) => tracks.reduce((sum, t) => sum + t.duration, 0)
const sizeOf = (title: string) => (title.length < 14 ? '[--size:clamp(3.5rem,11vw,12rem)]' : title.length < 30 ? '[--size:clamp(2.6rem,7vw,7.5rem)]' : '[--size:clamp(2.1rem,4.6vw,4.75rem)]')
/** Keeps the longest word on one line, down to a size that is still a heading. */
const longest = (title: string) => Math.max(...title.split(' ').map((word) => word.length))

interface Props { title: string; note?: string; tracks: Track[]; picture?: Picture | null; children?: React.ReactNode }

/** The top of a page that holds one list: its name, its length and a record that turns while it plays. */
export function ListHeader({ title, note, tracks, picture = tracks[0]?.cover ?? null, children }: Props) {
  const { play, shuffle, toggleShuffle, playing } = usePlayer()
  return (
    <header className="bleed relative isolate -mx-4 mb-10 overflow-x-clip sm:-mx-8 lg:-mx-12">
      <div className="grid items-center gap-x-10 gap-y-6 pb-12 md:min-h-[min(38rem,72svh)] md:grid-cols-[minmax(0,1fr)_min(44vw,38rem)]">
        <div className="relative z-10 order-2 min-w-0 md:order-none">
          <h1 className={cn('text-[length:max(1.75rem,min(var(--size),calc(88vw/(var(--longest)*0.72))))] break-words md:text-[length:max(1.75rem,min(var(--size),calc(46vw/(var(--longest)*0.72))))]', sizeOf(title))} style={{ '--longest': longest(title) } as React.CSSProperties}><Stretch text={title} /></h1>
          {note && <p className="mt-6 line-clamp-4 max-w-[56ch] text-lg font-medium whitespace-pre-line">{note}</p>}
          {tracks.length > 0 && <p className="mt-4 text-lg">{counted(tracks.length, 'bài')}, {formatLength(seconds(tracks))}</p>}
          <div className="mt-8 flex flex-wrap gap-2.5">
            {tracks.length > 0 && <>
              <Button size="lg" onClick={() => { if (shuffle) toggleShuffle(); play(tracks) }}><IconPlay />Phát</Button>
              <Button size="lg" variant="outline" onClick={() => { if (!shuffle) toggleShuffle(); play(tracks, Math.floor(Math.random() * tracks.length)) }}><IconShuffle />Trộn bài</Button>
            </>}
            {children}
          </div>
        </div>
        <div aria-hidden className="relative w-[min(82vw,24rem)] justify-self-center md:w-full md:translate-x-[8%]">
          <div className="record record-turn shadow-[0_2rem_4rem_#0000004d]" style={{ animationPlayState: playing ? 'running' : 'paused' }}>
            <Cover picture={picture} size="large" className="absolute inset-[27%] rounded-full bg-pop" /><span className="absolute inset-[48.5%] rounded-full bg-ground" />
          </div>
        </div>
      </div>
    </header>
  )
}
