import { useQuery } from '@tanstack/react-query'
import { Search } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { artistSearchQuery, MixLink, mixSearchQuery } from '@/entities/collection'
import { Cover, trackSearchQuery } from '@/entities/track'
import { formatCount } from '@/shared/lib/format'
import { Input } from '@/shared/ui/input'
import { Page } from '@/shared/ui/page'
import { Remote, TrackList } from '@/widgets/track-list'

const TYPING_PAUSE_MS = 350

function Results({ term }: { term: string }) {
  const tracks = useQuery(trackSearchQuery(term))
  const artists = useQuery(artistSearchQuery(term))
  const mixes = useQuery(mixSearchQuery(term))
  return (
    <div className="mt-12 grid gap-14">
      <section><h2 className="mb-4 text-2xl font-bold">Bài hát</h2><Remote query={tracks}>{(items) => items.length ? <TrackList tracks={items} columns /> : <p>Không có bài nào khớp với “{term}”. Thử tên nghệ sĩ hoặc một từ ngắn hơn.</p>}</Remote></section>
      {!!artists.data?.length && (
        <section>
          <h2 className="mb-5 text-2xl font-bold">Nghệ sĩ</h2>
          <ul className="grid grid-cols-3 gap-4 sm:grid-cols-6 sm:gap-6">
            {artists.data.map((a) => (
              <li key={a.id}><Link to={`/nghe-si/${a.id}`} className="group block rounded-lg text-center"><Cover picture={a.picture} className="w-full rounded-full" /><span className="mt-3 block truncate font-semibold group-hover:underline">{a.name}</span><span className="block text-sm text-muted-foreground">{formatCount(a.followers)} người theo dõi</span></Link></li>
            ))}
          </ul>
        </section>
      )}
      {!!mixes.data?.length && <section><h2 className="mb-5 text-2xl font-bold">Tuyển tập</h2><ul className="grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 lg:grid-cols-4">{mixes.data.map((mix) => <li key={mix.id}><MixLink mix={mix} /></li>)}</ul></section>}
    </div>
  )
}

export default function SearchPage() {
  const [params, setParams] = useSearchParams()
  const term = params.get('q')?.trim() ?? ''
  const [text, setText] = useState(term)
  useEffect(() => {
    const wanted = text.trim()
    if (wanted === term) return
    const timer = setTimeout(() => setParams(wanted ? { q: wanted } : {}, { replace: true }), TYPING_PAUSE_MS)
    return () => clearTimeout(timer)
  }, [text, term, setParams])
  return (
    <Page>
      <h1 className="mb-6 text-4xl font-bold sm:text-5xl">Tìm kiếm</h1>
      <form role="search" onSubmit={(e) => { e.preventDefault(); setParams(text.trim() ? { q: text.trim() } : {}, { replace: true }) }} className="relative max-w-2xl">
        <Search aria-hidden className="absolute top-1/2 left-4 size-5 -translate-y-1/2" />
        <Input type="search" autoFocus autoComplete="off" aria-label="Tìm bài hát, nghệ sĩ, tuyển tập" placeholder="Bài hát, nghệ sĩ, tuyển tập" value={text} onChange={(e) => setText(e.target.value)} className="h-14 bg-sheet pl-12 text-lg md:text-lg" />
      </form>
      {term ? <Results key={term} term={term} /> : <p className="mt-8 text-muted-foreground">Nhập tên bài hát hoặc nghệ sĩ để tìm trên Audius.</p>}
    </Page>
  )
}
