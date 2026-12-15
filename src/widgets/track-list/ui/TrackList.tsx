import { cn } from 'cn'
import { Pause, Play } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Cover, type Track } from '@/entities/track'
import { LikeButton, TrackMenu } from '@/features/library'
import { currentTrack, usePlayer } from '@/features/player'
import { formatTime } from '@/shared/lib/format'

interface Props { tracks: Track[]; ranked?: boolean; columns?: boolean; onRemove?: (track: Track) => void }

/** Pressing a track plays the list from there. */
export function TrackList({ tracks, ranked = false, columns = false, onRemove }: Props) {
  const currentId = usePlayer((s) => currentTrack(s)?.id)
  const playing = usePlayer((s) => s.playing)
  const { play, toggle, playNext, append } = usePlayer.getState()
  const List = ranked ? 'ol' : 'ul'
  return (
    <List className={cn('grid', columns && 'gap-x-8 lg:grid-cols-2')}>
      {tracks.map((track, i) => {
        const current = track.id === currentId
        const Icon = current && playing ? Pause : Play
        return (
          <li key={track.id} className={cn('group grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-lg py-1.5 pr-1 hover:bg-sheet sm:gap-4', ranked && 'sm:grid-cols-[2.25rem_auto_minmax(0,1fr)_auto]', current && 'bg-sheet')}>
            {ranked && <span className="wide hidden text-right text-lg font-semibold tabular-nums sm:block">{i + 1}</span>}
            <button type="button" aria-label={`${current && playing ? 'Tạm dừng' : 'Phát'} ${track.title}`} onClick={() => (current ? toggle() : play(tracks, i))} className="relative ml-1.5 rounded-md outline-offset-2 sm:ml-0">
              <Cover picture={track.cover} size="small" className="size-14 rounded-md" />
              <span className={cn('absolute inset-0 grid place-items-center rounded-md bg-ink/60 text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100', current && 'opacity-100')}><Icon className="size-6 fill-current" /></span>
            </button>
            <div className="min-w-0">
              <p className="truncate font-semibold">{track.title}</p>
              <Link to={`/nghe-si/${track.artist.id}`} className="block w-fit max-w-full truncate rounded-sm text-sm text-muted-foreground hover:text-foreground hover:underline">{track.artist.name}</Link>
            </div>
            <div className="flex items-center">
              <span className="mr-2 hidden text-sm text-muted-foreground tabular-nums sm:inline">{formatTime(track.duration)}</span>
              <LikeButton track={track} className="hidden sm:inline-flex" />
              <TrackMenu track={track} onPlayNext={playNext} onQueue={append} onRemove={onRemove && (() => onRemove(track))} />
            </div>
          </li>
        )
      })}
    </List>
  )
}
