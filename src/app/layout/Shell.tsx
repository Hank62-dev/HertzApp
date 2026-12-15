import { useQuery } from '@tanstack/react-query'
import { cn } from 'cn'
import { Compass, Library, Search } from 'lucide-react'
import { Suspense, useState } from 'react'
import { Link, NavLink, Outlet, ScrollRestoration } from 'react-router-dom'
import { trendingQuery } from '@/entities/track'
import { currentTrack, PlayerRuntime, useCoverTint, usePlayer } from '@/features/player'
import { NowPlaying, PlayerBar, type Stage } from '@/widgets/player'
import { Wordmark } from './Wordmark'

const LINKS = [
  { to: '/', label: 'Khám phá', Icon: Compass },
  { to: '/tim-kiem', label: 'Tìm kiếm', Icon: Search },
  { to: '/thu-vien', label: 'Thư viện', Icon: Library },
]

export function Shell() {
  const [open, setOpen] = useState(false)
  const current = usePlayer(currentTrack)
  const { data: trending } = useQuery(trendingQuery(null))
  const featured = current ?? trending?.[0] ?? null
  const hue = useCoverTint(featured?.cover ?? null)
  return (
    <div className="flex min-h-dvh flex-col">
      <a href="#noi-dung" className="sr-only z-50 rounded-md bg-ink px-4 py-3 text-white focus:not-sr-only focus:fixed focus:top-2 focus:left-2">Tới nội dung chính</a>
      <header className="sticky top-0 z-30 bg-background">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-8">
          <Link to="/" aria-label="Hertz, trang chủ" className="rounded-md"><Wordmark /></Link>
          <nav aria-label="Chính" className="hidden gap-1 md:flex">
            {LINKS.map(({ to, label, Icon }) => (
              <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => cn('flex h-11 items-center gap-2 rounded-lg px-4 font-medium hover:bg-sheet', isActive && 'bg-sheet')}><Icon className="size-4.5" />{label}</NavLink>
            ))}
          </nav>
        </div>
      </header>
      <main id="noi-dung" tabIndex={-1} className="w-full flex-1 pb-16 outline-none">
        <Suspense fallback={null}><Outlet context={{ featured, hue, covered: open } satisfies Stage} /></Suspense>
      </main>
      <footer className="mx-auto w-full max-w-7xl px-4 pb-8 text-sm text-muted-foreground sm:px-8">Nhạc do các nghệ sĩ đăng trên <a href="https://audius.co" className="underline hover:text-foreground">Audius</a>.</footer>
      <div className="sticky bottom-0 z-30">
        <PlayerBar onExpand={() => setOpen(true)} />
        <nav aria-label="Chính" className="grid grid-cols-3 bg-background pb-[env(safe-area-inset-bottom)] md:hidden">
          {LINKS.map(({ to, label, Icon }) => (
            <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => cn('grid h-14 place-items-center content-center gap-0.5 text-xs font-medium', isActive ? 'bg-sheet' : 'text-muted-foreground')}><Icon className="size-5" />{label}</NavLink>
          ))}
        </nav>
      </div>
      <NowPlaying open={open} onOpenChange={setOpen} hue={hue} />
      <PlayerRuntime />
      <ScrollRestoration />
    </div>
  )
}
