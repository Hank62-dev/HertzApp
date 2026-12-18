import { useQuery } from '@tanstack/react-query'
import { cn } from 'cn'
import { Suspense, useState } from 'react'
import { Link, NavLink, Outlet, ScrollRestoration, useLocation } from 'react-router-dom'
import { trendingQuery } from '@/entities/track'
import { currentTrack, PlayerRuntime, useCoverTint, usePlayer, VideoScreen } from '@/features/player'
import { SearchBox } from '@/features/search'
import { useMedia } from '@/shared/lib/use-media'
import { IconExplore, IconLibrary, IconSearch } from '@/shared/ui/icons'
import { NowPanel, NowPlaying, PlayerBar, type Stage } from '@/widgets/player'
import { Sidebar } from './Sidebar'
import { Wordmark } from './Wordmark'

const LINKS = [
  { to: '/', label: 'Khám phá', Icon: IconExplore },
  { to: '/tim-kiem', label: 'Tìm kiếm', Icon: IconSearch },
  { to: '/thu-vien', label: 'Thư viện', Icon: IconLibrary },
]
const outside = 'underline underline-offset-4 hover:text-sand'

/** Library on the left, the page in the middle, what is playing on the right, the player along the bottom. */
export function Shell() {
  const [open, setOpen] = useState(false)
  const roomForPanel = useMedia('(width >= 80rem)')
  const searching = useLocation().pathname === '/tim-kiem'
  const current = usePlayer(currentTrack)
  const { data: trending } = useQuery(trendingQuery(null))
  const featured = current ?? trending?.[0] ?? null
  const hue = useCoverTint(featured?.cover ?? null)
  return (
    <div className="flex min-h-dvh flex-col bg-ink">
      <a href="#noi-dung" className="sr-only z-50 bg-ink px-4 py-3 text-cream focus:not-sr-only focus:fixed focus:top-2 focus:left-2">Tới nội dung chính</a>
      <header className="on-dark sticky top-0 z-30 grid h-16 grid-cols-[auto_1fr] items-center gap-4 bg-ink px-4 md:grid-cols-[1fr_minmax(0,34rem)_1fr]">
        <Link to="/" viewTransition aria-label="Hertz, trang chủ" className="w-fit text-ground"><Wordmark /></Link>
        <div className="hidden items-center gap-2 md:flex">
          <NavLink to="/" end viewTransition aria-label="Khám phá" className="grid size-12 shrink-0 place-items-center rounded-full bg-secondary transition-colors hover:bg-ground hover:text-ink aria-[current=page]:bg-ground aria-[current=page]:text-ink"><IconExplore className="size-6" /></NavLink>
          <SearchBox className="flex-1" />
        </div>
        {searching && <SearchBox autoFocus className="md:hidden" />}
      </header>
      <div className="grid flex-1 grid-cols-[minmax(0,1fr)] lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-2 lg:px-2 xl:grid-cols-[17rem_minmax(0,1fr)_auto]">
        <Sidebar />
        <div className="@container flex min-w-0 flex-col bg-ground">
          <main id="noi-dung" tabIndex={-1} className="w-full flex-1 pb-24 outline-none">
            <Suspense fallback={null}><Outlet context={{ featured, hue, covered: open } satisfies Stage} /></Suspense>
          </main>
          <footer className="on-dark relative isolate overflow-hidden bg-ink pt-16 pb-8">
            <p aria-hidden className="wide text-center text-[17.5cqw] leading-[0.72]! text-ground [font-stretch:150%]">Hertz</p>
            <p className="bleed mt-10 text-sm text-muted-foreground">Nhạc do các nghệ sĩ đăng trên <a href="https://audius.co" className={outside}>Audius</a>. Video từ YouTube theo <a href="https://www.youtube.com/t/terms" className={outside}>điều khoản của YouTube</a> và <a href="https://policies.google.com/privacy" className={outside}>chính sách quyền riêng tư của Google</a>. Lời bài hát từ <a href="https://lrclib.net" className={outside}>LRCLIB</a> và Lyrics.ovh.</p>
          </footer>
        </div>
        {roomForPanel && <NowPanel />}
      </div>
      <div className="sticky bottom-0 z-30">
        <PlayerBar onExpand={() => setOpen(true)} />
        <nav aria-label="Chính" className="grid grid-cols-3 bg-ground pb-[env(safe-area-inset-bottom)] lg:hidden">
          {LINKS.map(({ to, label, Icon }) => (
            <NavLink key={to} to={to} end={to === '/'} viewTransition className={({ isActive }) => cn('grid h-15 place-items-center content-center gap-1 text-xs font-semibold', isActive && 'bg-ink text-ground')}><Icon className="size-5" />{label}</NavLink>
          ))}
        </nav>
      </div>
      <NowPlaying open={open} onOpenChange={setOpen} hue={hue} />
      <PlayerRuntime />
      <VideoScreen />
      <ScrollRestoration />
    </div>
  )
}
