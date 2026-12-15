import { useQuery } from '@tanstack/react-query'
import { useParams } from 'react-router-dom'
import { toast } from 'sonner'
import { mixQuery } from '@/entities/collection'
import { useLibrary } from '@/features/library'
import { Button } from '@/shared/ui/button'
import { IconAddToList } from '@/shared/ui/icons'
import { Page } from '@/shared/ui/page'
import { ListHeader, Remote, TrackList } from '@/widgets/track-list'

export default function MixPage() {
  const query = useQuery(mixQuery(useParams().id!))
  const create = useLibrary((s) => s.createPlaylist)
  return (
    <Page>
      <Remote query={query}>
        {({ mix, tracks }) => <>
          <ListHeader title={mix.title} note={`Tuyển chọn bởi ${mix.by}`} tracks={tracks} picture={mix.cover}>
            {tracks.length > 0 && <Button size="lg" variant="outline" onClick={() => { create(mix.title, tracks); toast('Đã lưu vào thư viện.') }}><IconAddToList />Lưu vào thư viện</Button>}
          </ListHeader>
          {tracks.length ? <TrackList tracks={tracks} /> : <p>Tuyển tập này không có bài nào nghe được miễn phí.</p>}
        </>}
      </Remote>
    </Page>
  )
}
