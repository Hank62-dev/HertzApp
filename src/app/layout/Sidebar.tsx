import { useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { Cover } from '@/entities/track'
import { PlaylistDialog, useLibrary } from '@/features/library'
import { counted } from '@/shared/lib/format'
import { Button } from '@/shared/ui/button'
import { IconHeart, IconLibrary, IconPlus } from '@/shared/ui/icons'

const row = 'group flex items-center gap-3 p-2 transition-colors hover:bg-accent aria-[current=page]:bg-ground aria-[current=page]:text-ink aria-[current=page]:[--muted-foreground:#121014c9]'

/** The library, always at hand. */
export function Sidebar() {
  const { liked, playlists, createPlaylist } = useLibrary()
  const [naming, setNaming] = useState(false)
  const navigate = useNavigate()
  return (
    <aside aria-label="Thư viện của bạn" className="on-dark sticky top-16 hidden h-[calc(100dvh-10rem)] flex-col bg-panel lg:flex">
      <div className="flex items-center justify-between py-2 pr-2 pl-4">
        <NavLink to="/thu-vien" end viewTransition className="squeeze flex h-11 items-center gap-2.5 text-2xl"><IconLibrary className="size-5" />Thư viện</NavLink>
        <Button variant="ghost" size="icon" className="rounded-full" aria-label="Tạo playlist" onClick={() => setNaming(true)}><IconPlus className="size-5" /></Button>
      </div>
      <ul className="min-h-0 flex-1 overflow-y-auto px-2 pb-4 [scrollbar-width:thin]">
        <li><NavLink to="/thu-vien/da-thich" viewTransition className={row}>
          <span className="grid size-13 shrink-0 place-items-center bg-ground text-ink group-aria-[current=page]:bg-ink group-aria-[current=page]:text-ground"><IconHeart filled className="size-6" /></span>
          <span className="min-w-0"><span className="wide block truncate pb-1 text-lg">Bài đã thích</span><span className="block truncate text-sm text-muted-foreground">{counted(liked.length, 'bài')}</span></span>
        </NavLink></li>
        {playlists.map((p) => (
          <li key={p.id}><NavLink to={`/thu-vien/${p.id}`} viewTransition className={row}>
            <Cover picture={p.tracks[0]?.cover ?? null} size="small" className="size-13 bg-secondary text-cream/50" />
            <span className="min-w-0"><span className="wide block truncate pb-1 text-lg">{p.name}</span><span className="block truncate text-sm text-muted-foreground">{counted(p.tracks.length, 'bài')}</span></span>
          </NavLink></li>
        ))}
        {playlists.length === 0 && <li className="p-3 text-sm text-muted-foreground"><p>Chưa có playlist nào.</p><Button size="sm" variant="outline" className="mt-3" onClick={() => setNaming(true)}>Tạo playlist</Button></li>}
      </ul>
      <PlaylistDialog open={naming} onOpenChange={setNaming} title="Playlist mới" submit="Tạo playlist" onSave={(name) => navigate(`/thu-vien/${createPlaylist(name)}`)} />
    </aside>
  )
}
