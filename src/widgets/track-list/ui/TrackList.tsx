import { cn } from 'cn'
import { Link } from 'react-router-dom'
import { Cover, type Track } from '@/entities/track'
import { LikeButton, TrackMenu } from '@/features/library'
import { Bars, currentTrack, usePlayer } from '@/features/player'
import { formatTime } from '@/shared/lib/format'
import { IconPause, IconPlay } from '@/shared/ui/icons'

interface Props { tracks: Track[]; ranked?: boolean; onRemove?: (track: Track) => void }

/** Pressing a track plays the list from there. The row under the pointer, and the one playing, print in reverse. */
export function TrackList({ tracks, ranked = false, onRemove }: Props) {
  const currentId = usePlayer((s) => currentTrack(s)?.id)
  const playing = usePlayer((s) => s.playing)
  const { play, toggle, playNext, append } = usePlayer.getState()
  const List = ranked ? 'ol' : 'ul'
  return (
    <List className="-mx-4 border-t-3 sm:mx-0">
      {tracks.map((track, i) => {
        const current = track.id === currentId
        const sounding = current && playing
        return (
          <li key={track.id} className={cn('track group relative isolate grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 border-b-3 px-4 py-2.5 sm:gap-6 sm:px-3', ranked && 'sm:grid-cols-[4.5rem_auto_minmax(0,1fr)_auto]', current && 'track-on')}>
            {ranked && <span className="wide hidden text-5xl tabular-nums transition-[font-stretch] duration-500 ease-out [font-stretch:70%] group-hover:[font-stretch:140%] sm:block">{i + 1}</span>}
            <Cover picture={track.cover} size="small" className="size-14 transition-transform duration-500 ease-out group-hover:scale-125 group-hover:-rotate-6 sm:size-16" />
            <div className="min-w-0">
              {/* The whole row presses this button. */}
              <button type="button" aria-label={`${sounding ? 'Tạm dừng' : 'Phát'} ${track.title}`} onClick={() => (current ? toggle() : play(tracks, i))} className="wide block max-w-full truncate pt-1 pb-1.5 text-left text-xl transition-[font-stretch] duration-500 ease-out outline-none [font-stretch:92%] group-hover:[font-stretch:112%] after:absolute after:inset-0 after:-z-10 focus-visible:underline sm:text-3xl">{track.title}</button>
              <Link to={`/nghe-si/${track.artist.id}`} viewTransition className="block w-fit max-w-full truncate text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">{track.artist.name}</Link>
            </div>
            <div className="flex items-center">
              {sounding ? <Bars className="pointer-events-none mr-3 size-7" /> : <span className="mr-3 hidden tabular-nums group-hover:hidden sm:inline">{formatTime(track.duration)}</span>}
              {!sounding && <IconPlay aria-hidden className="pointer-events-none mr-3 hidden size-7 sm:group-hover:block" />}
              {sounding && <IconPause aria-hidden className="pointer-events-none mr-3 hidden size-7 sm:group-hover:block" />}
              <LikeButton track={track} className="hidden sm:inline-flex" />
              <TrackMenu track={track} onPlayNext={playNext} onQueue={append} onRemove={onRemove && (() => onRemove(track))} />
            </div>
          </li>
        )
      })}
    </List>
  )
}
