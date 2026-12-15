import type { UseQueryResult } from '@tanstack/react-query'
import { AudiusError } from '@/shared/api/audius'
import { YouTubeError } from '@/shared/api/youtube'
import { Button } from '@/shared/ui/button'
import { Skeleton } from '@/shared/ui/skeleton'

/** Failures of YouTube that trying again would not fix. */
const YOUTUBE_NOTES: Record<number, string> = {
  501: 'Tìm trên YouTube chưa được bật. Bạn vẫn dán link YouTube vào ô tìm kiếm để nghe được.',
  429: 'Hôm nay đã hết lượt tìm trên YouTube. Dán link YouTube vào ô tìm kiếm để nghe, hoặc quay lại vào ngày mai.',
  400: 'Từ tìm kiếm quá dài. Thử ngắn hơn.', 401: 'Chủ video này không cho phát ở trang khác.', 403: 'Chủ video này không cho phát ở trang khác.', 404: 'Không có video nào ở link này.',
}
/** Loading, failure and success for anything read from Audius or YouTube. */
export function Remote<T>({ query, rows = 6, children }: { query: UseQueryResult<T>; rows?: number; children: (data: T) => React.ReactNode }) {
  if (query.data !== undefined) return children(query.data)
  if (query.error) {
    const fromYouTube = query.error instanceof YouTubeError
    const note = fromYouTube ? YOUTUBE_NOTES[(query.error as YouTubeError).status] : undefined
    const gone = note !== undefined || query.error instanceof AudiusError && query.error.status < 500 && query.error.status !== 429
    return (
      <div className="grid justify-items-start gap-4 py-6">
        <p className="text-xl">{note ?? (gone ? 'Nội dung này không còn trên Audius.' : `Không kết nối được với ${fromYouTube ? 'YouTube' : 'Audius'}. Kiểm tra mạng rồi thử lại.`)}</p>
        {!gone && <Button variant="outline" onClick={() => void query.refetch()}>Thử lại</Button>}
      </div>
    )
  }
  return <div role="status" aria-label="Đang tải" className="grid gap-3">{Array.from({ length: rows }, (_, i) => <Skeleton key={i} className="h-20" />)}</div>
}
