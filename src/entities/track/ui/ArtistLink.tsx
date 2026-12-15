import { Link } from 'react-router-dom'
import { watchUrl } from '@/shared/api/youtube'
import type { Track } from '../model/track'
import { videoOf } from '../model/video'

/** Goes to the artist's page, or to YouTube for a video. */
export function ArtistLink({ track, className }: { track: Track; className?: string }) {
  const video = videoOf(track)
  if (video) return <a href={watchUrl(video)} target="_blank" rel="noreferrer" title="Xem trên YouTube" className={className}>{track.artist.name}</a>
  return <Link to={`/nghe-si/${track.artist.id}`} viewTransition className={className}>{track.artist.name}</Link>
}
