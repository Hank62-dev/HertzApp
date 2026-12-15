import { useQuery } from '@tanstack/react-query'
import { cn } from 'cn'
import { Suspense, useState } from 'react'
import { Link, NavLink, Outlet, ScrollRestoration } from 'react-router-dom'
import { trendingQuery } from '@/entities/track'
import { currentTrack, PlayerRuntime, useCoverTint, usePlayer, VideoScreen } from '@/features/player'
import { IconExplore, IconLibrary, IconSearch } from '@/shared/ui/icons'
import { NowPlaying, PlayerBar, type Stage } from '@/widgets/player'
import { Wordmark } from './Wordmark'

const LINKS = [
  { to: '/', label: 'Khám phá', Icon: IconExplore },
  { to: '/tim-kiem', label: 'Tìm kiếm', Icon: IconSearch },
  { to: '/thu-vien', label: 'Thư viện', Icon: IconLibrary },
]

export function Shell() {
  const [open, setOpen] = useState(false)
  const current = usePlayer(currentTrack)
  const { data: trending } = useQuery(trendingQuery(null))
  const featured = current ?? trending?.[0] ?? null
  const hue = useCoverTint(featured?.cover ?? null)
  return (
    <div className="flex min-h-dvh flex-col">
      <a href="#noi-dung" className="sr-only z-50 bg-ink px-4 py-3 text-cream focus:not-sr-only focus:fixed focus:top-2 focus:left-2">Tới nội dung chính</a>
      <header className="bleed sticky top-0 z-30 flex h-16 items-center justify-between bg-ground">
        <Link to="/" viewTransition aria-label="Hertz, trang chủ"><Wordmark /></Link>
        <nav aria-label="Chính" className="hidden items-center gap-5 md:flex">
          {LINKS.map(({ to, label }) => <NavLink key={to} to={to} end={to === '/'} viewTransition className="squeeze flex h-11 items-center text-2xl">{label}</NavLink>)}
        </nav>
      </header>
      <main id="noi-dung" tabIndex={-1} className="w-full flex-1 pb-24 outline-none">
        <Suspense fallback={null}><Outlet context={{ featured, hue, covered: open } satisfies Stage} /></Suspense>
      </main>
      <footer className="on-dark relative isolate overflow-hidden bg-ink pt-20 pb-10">
        <p aria-hidden className="wide text-center text-[17.5vw] leading-[0.72]! text-ground [font-stretch:150%]">Hertz</p>
        <p className="bleed mt-12">Nhạc do các nghệ sĩ đăng trên <a href="https://audius.co" className="underline underline-offset-4 hover:text-sand">Audius</a>. Video từ YouTube theo <a href="https://www.youtube.com/t/terms" className="underline underline-offset-4 hover:text-sand">điều khoản của YouTube</a> và <a href="https://policies.google.com/privacy" className="underline underline-offset-4 hover:text-sand">chính sách quyền riêng tư của Google</a>. Lời bài hát từ <a href="https://lrclib.net" className="underline underline-offset-4 hover:text-sand">LRCLIB</a> và Lyrics.ovh.</p>
      </footer>
      <div className="sticky bottom-0 z-30">
        <PlayerBar onExpand={() => setOpen(true)} />
        <nav aria-label="Chính" className="grid grid-cols-3 bg-ground pb-[env(safe-area-inset-bottom)] md:hidden">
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
