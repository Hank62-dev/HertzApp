import { Play, Shuffle } from 'lucide-react'
import type { Track } from '@/entities/track'
import { usePlayer } from '@/features/player'
import { counted, formatLength } from '@/shared/lib/format'
import { Button } from '@/shared/ui/button'

const seconds = (tracks: Track[]) => tracks.reduce((sum, t) => sum + t.duration, 0)

/** The top of a page that holds one list: title, length and play buttons. */
export function ListHeader({ title, note, tracks, art, children }: { title: string; note?: string; tracks: Track[]; art?: React.ReactNode; children?: React.ReactNode }) {
  const { play, shuffle, toggleShuffle } = usePlayer()
  return (
    <header className="mb-8 flex flex-col gap-6 sm:flex-row sm:items-end">
      {art}
      <div className="min-w-0">
        <h1 className="text-4xl leading-tight font-bold break-words sm:text-5xl">{title}</h1>
        {note && <p className="mt-3 line-clamp-3 max-w-[60ch] whitespace-pre-line text-muted-foreground">{note}</p>}
        {tracks.length > 0 && <p className="mt-2 text-muted-foreground">{counted(tracks.length, 'bài')}, {formatLength(seconds(tracks))}</p>}
        <div className="mt-5 flex flex-wrap gap-2">
          {tracks.length > 0 && <>
            <Button onClick={() => { if (shuffle) toggleShuffle(); play(tracks) }}><Play className="fill-current" />Phát</Button>
            <Button variant="outline" onClick={() => { if (!shuffle) toggleShuffle(); play(tracks, Math.floor(Math.random() * tracks.length)) }}><Shuffle />Trộn bài</Button>
          </>}
          {children}
        </div>
      </div>
    </header>
  )
}
