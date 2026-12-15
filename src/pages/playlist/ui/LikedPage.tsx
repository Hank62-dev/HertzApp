import { useLibrary } from '@/features/library'
import { Page } from '@/shared/ui/page'
import { ListHeader, TrackList } from '@/widgets/track-list'

export default function LikedPage() {
  const liked = useLibrary((s) => s.liked)
  return <Page><ListHeader title="Bài đã thích" tracks={liked} />{liked.length ? <TrackList tracks={liked} /> : <p className="text-xl">Chưa có bài nào. Bấm trái tim ở một bài để lưu vào đây.</p>}</Page>
}
