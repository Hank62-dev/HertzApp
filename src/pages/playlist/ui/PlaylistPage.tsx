import { Pencil, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import { PlaylistDialog, useLibrary } from '@/features/library'
import { Button } from '@/shared/ui/button'
import { Page } from '@/shared/ui/page'
import { ListHeader, TrackList } from '@/widgets/track-list'

export default function PlaylistPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [naming, setNaming] = useState(false)
  const { playlists, renamePlaylist, deletePlaylist, restorePlaylist, removeFromPlaylist } = useLibrary()
  const index = playlists.findIndex((p) => p.id === id)
  const playlist = playlists[index]
  if (!playlist) return <Page><h1 className="text-4xl font-bold">Không có playlist này</h1><p className="my-5">Có thể nó đã bị xóa, hoặc được tạo ở trình duyệt khác.</p><Button asChild><Link to="/thu-vien">Mở thư viện</Link></Button></Page>

  function remove() {
    const kept = playlist!
    void navigate('/thu-vien')
    deletePlaylist(kept.id)
    toast(`Đã xóa ${kept.name}.`, { action: { label: 'Hoàn tác', onClick: () => restorePlaylist(kept, index) } })
  }
  return (
    <Page>
      <ListHeader title={playlist.name} tracks={playlist.tracks}>
        <Button variant="outline" onClick={() => setNaming(true)}><Pencil />Đổi tên</Button>
        <Button variant="outline" onClick={remove}><Trash2 />Xóa playlist</Button>
      </ListHeader>
      {playlist.tracks.length ? <TrackList tracks={playlist.tracks} onRemove={(track) => removeFromPlaylist(playlist.id, track.id)} /> : <p>Playlist đang trống. <Link to="/tim-kiem" className="underline">Tìm bài hát</Link> rồi chọn “Thêm vào playlist”.</p>}
      <PlaylistDialog open={naming} onOpenChange={setNaming} title="Đổi tên playlist" submit="Lưu tên" name={playlist.name} onSave={(name) => renamePlaylist(playlist.id, name)} />
    </Page>
  )
}
