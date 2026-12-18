import { ArtistLink, Cover, videoOf } from '@/entities/track'
import { LikeButton } from '@/features/library'
import { currentTrack, Stretch, usePlayer, VideoSlot } from '@/features/player'
import { SideView } from './SideView'

/** The right column: the artwork of the current track, its name, and its words or the queue. A video takes the place of the artwork. */
export function NowPanel() {
  const track = usePlayer(currentTrack)
  if (!track) return null
  const video = videoOf(track)
  return (
    <aside aria-label="Đang phát" className="on-dark sticky top-16 flex h-[calc(100dvh-10rem)] w-92 flex-col bg-panel">
      <div className="relative shrink-0">
        <Cover picture={track.cover} size="large" className={video ? 'aspect-auto h-52 w-full' : 'aspect-auto h-[min(23rem,34dvh)] w-full'} />
        {video && <VideoSlot className="absolute inset-0" />}
      </div>
      <div className="flex items-start justify-between gap-2 px-4 pt-4">
        <div className="min-w-0">
          <h2 className="line-clamp-2 pb-1 text-2xl"><Stretch text={track.title} /></h2>
          <ArtistLink track={track} className="block truncate text-muted-foreground underline-offset-4 hover:text-foreground hover:underline" />
        </div>
        <LikeButton track={track} />
      </div>
      <SideView track={track} className="flex-1" />
    </aside>
  )
}
