import { useQuery } from '@tanstack/react-query'
import { ListPlus } from 'lucide-react'
import { useParams } from 'react-router-dom'
import { toast } from 'sonner'
import { mixQuery } from '@/entities/collection'
import { Cover } from '@/entities/track'
import { useLibrary } from '@/features/library'
import { Button } from '@/shared/ui/button'
import { Page } from '@/shared/ui/page'
import { ListHeader, Remote, TrackList } from '@/widgets/track-list'

export default function MixPage() {
  const query = useQuery(mixQuery(useParams().id!))
  const create = useLibrary((s) => s.createPlaylist)
  return (
    <Page>
      <Remote query={query}>
        {({ mix, tracks }) => <>
          <ListHeader title={mix.title} note={`Tuyển chọn bởi ${mix.by}`} tracks={tracks} art={<Cover picture={mix.cover} className="w-44 rounded-lg sm:w-56" />}>
            {tracks.length > 0 && <Button variant="outline" onClick={() => { create(mix.title, tracks); toast('Đã lưu vào thư viện.') }}><ListPlus />Lưu vào thư viện</Button>}
          </ListHeader>
          {tracks.length ? <TrackList tracks={tracks} /> : <p>Tuyển tập này không có bài nào nghe được miễn phí.</p>}
        </>}
      </Remote>
    </Page>
  )
}
