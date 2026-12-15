import { Ellipsis, ListEnd, ListPlus, ListStart, Plus, X } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import type { Track } from '@/entities/track'
import { Button } from '@/shared/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuSub, DropdownMenuSubContent, DropdownMenuSubTrigger, DropdownMenuTrigger } from '@/shared/ui/dropdown-menu'
import { useLibrary } from '../model/store'
import { PlaylistDialog } from './PlaylistDialog'

interface Props { track: Track; onPlayNext: (track: Track) => void; onQueue: (track: Track) => void; onRemove?: () => void }

export function TrackMenu({ track, onPlayNext, onQueue, onRemove }: Props) {
  const [naming, setNaming] = useState(false)
  const { playlists, addToPlaylist, createPlaylist } = useLibrary()
  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild><Button variant="ghost" size="icon" aria-label={`Tùy chọn cho ${track.title}`}><Ellipsis className="size-5" /></Button></DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-52 [&_[role=menuitem]]:min-h-10">
          <DropdownMenuItem onSelect={() => { onPlayNext(track); toast('Sẽ phát tiếp theo.') }}><ListStart />Phát tiếp theo</DropdownMenuItem>
          <DropdownMenuItem onSelect={() => { onQueue(track); toast('Đã thêm vào hàng đợi.') }}><ListEnd />Thêm vào hàng đợi</DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuSub>
            <DropdownMenuSubTrigger className="min-h-10 gap-2"><ListPlus className="size-4 text-muted-foreground" />Thêm vào playlist</DropdownMenuSubTrigger>
            <DropdownMenuSubContent className="max-h-72 w-52 overflow-y-auto [&_[role=menuitem]]:min-h-10">
              <DropdownMenuItem onSelect={() => setNaming(true)}><Plus />Playlist mới</DropdownMenuItem>
              {playlists.map((p) => <DropdownMenuItem key={p.id} onSelect={() => toast(addToPlaylist(p.id, track) ? `Đã thêm vào ${p.name}.` : `Đã có sẵn trong ${p.name}.`)}><span className="truncate">{p.name}</span></DropdownMenuItem>)}
            </DropdownMenuSubContent>
          </DropdownMenuSub>
          {onRemove && <><DropdownMenuSeparator /><DropdownMenuItem onSelect={onRemove}><X />Xóa khỏi playlist này</DropdownMenuItem></>}
        </DropdownMenuContent>
      </DropdownMenu>
      <PlaylistDialog open={naming} onOpenChange={setNaming} title="Playlist mới" submit="Tạo playlist" onSave={(name) => { createPlaylist(name, [track]); toast(`Đã thêm vào ${name}.`) }} />
    </>
  )
}
