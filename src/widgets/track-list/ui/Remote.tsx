import type { UseQueryResult } from '@tanstack/react-query'
import { AudiusError } from '@/shared/api/audius'
import { Button } from '@/shared/ui/button'
import { Skeleton } from '@/shared/ui/skeleton'

/** Loading, failure and success for anything read from Audius. */
export function Remote<T>({ query, rows = 6, children }: { query: UseQueryResult<T>; rows?: number; children: (data: T) => React.ReactNode }) {
  if (query.data !== undefined) return children(query.data)
  if (query.error) {
    const gone = query.error instanceof AudiusError && query.error.status < 500 && query.error.status !== 429
    return (
      <div className="grid justify-items-start gap-4 py-6">
        <p className="text-xl">{gone ? 'Nội dung này không còn trên Audius.' : 'Không kết nối được với Audius. Kiểm tra mạng rồi thử lại.'}</p>
        {!gone && <Button variant="outline" onClick={() => void query.refetch()}>Thử lại</Button>}
      </div>
    )
  }
  return <div role="status" aria-label="Đang tải" className="grid gap-3">{Array.from({ length: rows }, (_, i) => <Skeleton key={i} className="h-20" />)}</div>
}
