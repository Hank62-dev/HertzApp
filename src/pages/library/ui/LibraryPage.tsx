import { Heart, ListMusic, Plus } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Cover } from '@/entities/track'
import { PlaylistDialog, useLibrary, type Playlist } from '@/features/library'
import { counted } from '@/shared/lib/format'
import { Button } from '@/shared/ui/button'
import { Page } from '@/shared/ui/page'

function Covers({ tracks }: Pick<Playlist, 'tracks'>) {
  if (tracks.length === 0) return <span className="grid aspect-square place-items-center rounded-lg bg-secondary"><ListMusic className="size-10" /></span>
  if (tracks.length < 4) return <Cover picture={tracks[0]!.cover} className="w-full rounded-lg" />
  return <span className="grid grid-cols-2 overflow-hidden rounded-lg">{tracks.slice(0, 4).map((t) => <Cover key={t.id} picture={t.cover} size="small" className="w-full" />)}</span>
}

export default function LibraryPage() {
  const { liked, playlists, createPlaylist } = useLibrary()
  const [naming, setNaming] = useState(false)
  const navigate = useNavigate()
  return (
    <Page>
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-4xl font-bold sm:text-5xl">Thư viện</h1>
        <Button onClick={() => setNaming(true)}><Plus />Playlist mới</Button>
      </div>
      <Link to="/thu-vien/da-thich" className="stage on-dark group flex items-center gap-5 rounded-lg p-6">
        <Heart className="size-10 fill-sand text-sand" />
        <span><span className="wide block text-2xl font-bold group-hover:underline">Bài đã thích</span><span className="text-muted-foreground">{liked.length ? counted(liked.length, 'bài') : 'Bấm trái tim ở một bài để lưu vào đây'}</span></span>
      </Link>
      <h2 className="mt-12 mb-6 text-2xl font-bold">Playlist của bạn</h2>
      {playlists.length === 0 ? <p className="text-muted-foreground">Chưa có playlist nào. Tạo một cái, hoặc lưu một tuyển tập từ trang Khám phá.</p> : (
        <ul className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 sm:gap-x-6 lg:grid-cols-5">
          {playlists.map((p) => <li key={p.id}><Link to={`/thu-vien/${p.id}`} className="group block rounded-lg"><Covers tracks={p.tracks} /><span className="mt-3 block truncate font-semibold group-hover:underline">{p.name}</span><span className="text-sm text-muted-foreground">{counted(p.tracks.length, 'bài')}</span></Link></li>)}
        </ul>
      )}
      <PlaylistDialog open={naming} onOpenChange={setNaming} title="Playlist mới" submit="Tạo playlist" onSave={(name) => navigate(`/thu-vien/${createPlaylist(name)}`)} />
    </Page>
  )
}
