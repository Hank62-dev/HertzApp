import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Cover, type Track } from '@/entities/track'
import { PlaylistDialog, useLibrary } from '@/features/library'
import { Stretch } from '@/features/player'
import { counted } from '@/shared/lib/format'
import { Button } from '@/shared/ui/button'
import { IconHeart, IconPlus } from '@/shared/ui/icons'
import { Page } from '@/shared/ui/page'

const FAN = [[-34, -10], [-12, -3], [12, 4], [34, 11]] as const
/** Up to four covers in a pile. Pointing at the row spreads them like a hand of cards. */
function Fan({ tracks }: { tracks: Track[] }) {
  return (
    <span aria-hidden className="relative mr-10 hidden size-24 shrink-0 @2xl:block @5xl:size-32">
      {tracks.slice(0, FAN.length).map((t, i) => (
        <span key={t.id} style={{ '--x': `${FAN[i]![0]}%`, '--r': `${FAN[i]![1]}deg` } as React.CSSProperties} className="absolute inset-0 transition-transform duration-500 ease-out group-hover:transform-[translateX(var(--x))_rotate(var(--r))_scale(1.12)]"><Cover picture={t.cover} size="small" className="size-full bg-ink text-cream shadow-[0_0_0_3px_var(--ink)]" /></span>
      ))}
    </span>
  )
}
function Shelf({ to, name, note, tracks, children }: { to: string; name: string; note: string; tracks: Track[]; children?: React.ReactNode }) {
  return (
    <li>
      <Link to={to} viewTransition className="track group relative isolate flex min-h-36 items-center gap-5 border-b-3 px-4 py-5 @2xl:px-3 @5xl:min-h-44">
        {children}
        <span className="min-w-0 flex-1"><span className="wide block truncate pb-2 text-[clamp(2rem,6.4cqw,6.5rem)] transition-[font-stretch] duration-700 ease-out [font-stretch:80%] group-hover:[font-stretch:120%]">{name}</span><span className="block text-lg text-muted-foreground">{note}</span></span>
        <Fan tracks={tracks} />
      </Link>
    </li>
  )
}

export default function LibraryPage() {
  const { liked, playlists, createPlaylist } = useLibrary()
  const [naming, setNaming] = useState(false)
  const navigate = useNavigate()
  return (
    <Page>
      <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
        <h1 className="text-[clamp(4rem,14cqw,15rem)]"><Stretch text="Thư viện" /></h1>
        <Button size="lg" onClick={() => setNaming(true)}><IconPlus />Playlist mới</Button>
      </div>
      <ul className="-mx-4 border-t-3 @2xl:mx-0">
        <Shelf to="/thu-vien/da-thich" name="Bài đã thích" tracks={liked} note={liked.length ? counted(liked.length, 'bài') : 'Bấm trái tim ở một bài để lưu vào đây'}><IconHeart filled className="size-14 shrink-0 transition-transform duration-500 ease-out group-hover:scale-125 @5xl:size-20" /></Shelf>
        {playlists.map((p) => <Shelf key={p.id} to={`/thu-vien/${p.id}`} name={p.name} tracks={p.tracks} note={counted(p.tracks.length, 'bài')} />)}
      </ul>
      {playlists.length === 0 && <p className="mt-10 max-w-[48ch] text-xl">Chưa có playlist nào. Tạo một cái, hoặc lưu một tuyển tập từ trang Khám phá.</p>}
      <PlaylistDialog open={naming} onOpenChange={setNaming} title="Playlist mới" submit="Tạo playlist" onSave={(name) => navigate(`/thu-vien/${createPlaylist(name)}`)} />
    </Page>
  )
}
