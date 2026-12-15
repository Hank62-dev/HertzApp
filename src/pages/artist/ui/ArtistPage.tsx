import { useQuery } from '@tanstack/react-query'
import { useParams } from 'react-router-dom'
import { artistQuery } from '@/entities/collection'
import { Cover } from '@/entities/track'
import { Page } from '@/shared/ui/page'
import { ListHeader, Remote, TrackList } from '@/widgets/track-list'

export default function ArtistPage() {
  const query = useQuery(artistQuery(useParams().id!))
  return (
    <Page>
      <Remote query={query}>
        {({ artist, tracks }) => <>
          <ListHeader title={artist.name} note={artist.bio ?? undefined} tracks={tracks} art={<Cover picture={artist.picture} className="w-36 rounded-full sm:w-48" />} />
          {tracks.length ? <TrackList tracks={tracks} /> : <p>Nghệ sĩ này chưa có bài nào nghe được miễn phí.</p>}
        </>}
      </Remote>
    </Page>
  )
}
