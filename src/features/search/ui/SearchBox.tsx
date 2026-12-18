import { cn } from 'cn'
import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { IconClose, IconSearch } from '@/shared/ui/icons'

/** Long enough that a word is searched once and not letter by letter: YouTube allows few searches a day. */
const TYPING_PAUSE_MS = 800
const PAGE = '/tim-kiem'

/** The search page's question. It lives in the address, so every box shows the same one. */
export function SearchBox({ className, autoFocus }: { className?: string; autoFocus?: boolean }) {
  const navigate = useNavigate()
  const { pathname, search } = useLocation()
  const here = pathname === PAGE
  const term = here ? (new URLSearchParams(search).get('q') ?? '') : ''
  const [text, setText] = useState(term)
  const [shown, setShown] = useState(term)
  const box = useRef<HTMLInputElement>(null)
  // The address changed from elsewhere, such as the back button.
  if (term !== shown) { setShown(term); if (term !== text.trim()) setText(term) }

  function go(wanted: string) {
    const q = wanted.trim()
    if (here && q === term) return
    void navigate(q ? `${PAGE}?${new URLSearchParams({ q })}` : PAGE, { replace: here })
  }
  useEffect(() => {
    if (text.trim() === term) return
    const timer = setTimeout(() => go(text), TYPING_PAUSE_MS)
    return () => clearTimeout(timer)
  })
  return (
    <form role="search" onSubmit={(e) => { e.preventDefault(); go(text) }} className={cn('relative flex items-center', className)}>
      <IconSearch aria-hidden className="pointer-events-none absolute left-4 size-5" />
      <input ref={box} type="search" autoFocus={autoFocus} autoComplete="off" spellCheck={false} aria-label="Tìm bài hát, nghệ sĩ" placeholder="Bạn muốn nghe gì?" value={text} onFocus={() => { if (!here) void navigate(PAGE) }} onChange={(e) => setText(e.target.value)}
        className="h-12 w-full rounded-full bg-secondary pr-12 pl-12 text-base font-medium outline-none placeholder:text-muted-foreground focus:ring-3 focus:ring-ring [&::-webkit-search-cancel-button]:hidden" />
      {text && <button type="button" aria-label="Xóa chữ đã gõ" onClick={() => { setText(''); go(''); box.current?.focus() }} className="absolute right-1 grid size-10 place-items-center"><IconClose className="size-4" /></button>}
    </form>
  )
}
