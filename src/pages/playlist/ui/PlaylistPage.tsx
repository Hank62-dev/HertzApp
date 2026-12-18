import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import { PlaylistDialog, useLibrary } from '@/features/library'
import { Button } from '@/shared/ui/button'
import { IconPencil, IconTrash } from '@/shared/ui/icons'
import { Page } from '@/shared/ui/page'
import { ListHeader, TrackList } from '@/widgets/track-list'

export default function PlaylistPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [naming, setNaming] = useState(false)
  const { playlists, renamePlaylist, deletePlaylist, restorePlaylist, removeFromPlaylist } = useLibrary()
  const index = playlists.findIndex((p) => p.id === id)
  const playlist = playlists[index]
  if (!playlist) return <Page><h1 className="text-[clamp(3rem,9cqw,9rem)]">Không có playlist này</h1><p className="my-7 text-xl">Có thể nó đã bị xóa, hoặc được tạo ở trình duyệt khác.</p><Button asChild><Link to="/thu-vien">Mở thư viện</Link></Button></Page>

  function remove() {
    const kept = playlist!
    void navigate('/thu-vien')
    deletePlaylist(kept.id)
    toast(`Đã xóa ${kept.name}.`, { action: { label: 'Hoàn tác', onClick: () => restorePlaylist(kept, index) } })
  }
  return (
    <Page>
      <ListHeader title={playlist.name} tracks={playlist.tracks}>
        <Button size="lg" variant="outline" onClick={() => setNaming(true)}><IconPencil />Đổi tên</Button>
        <Button size="lg" variant="outline" onClick={remove}><IconTrash />Xóa playlist</Button>
      </ListHeader>
      {playlist.tracks.length ? <TrackList tracks={playlist.tracks} onRemove={(track) => removeFromPlaylist(playlist.id, track.id)} /> : <p className="text-xl">Playlist đang trống. <Link to="/tim-kiem" className="underline">Tìm bài hát</Link> rồi chọn “Thêm vào playlist”.</p>}
      <PlaylistDialog open={naming} onOpenChange={setNaming} title="Đổi tên playlist" submit="Lưu tên" name={playlist.name} onSave={(name) => renamePlaylist(playlist.id, name)} />
    </Page>
  )
}
