import { useQuery } from '@tanstack/react-query'
import { cn } from 'cn'
import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { artistSearchQuery, MixLink, mixSearchQuery } from '@/entities/collection'
import { Cover, GENRES, trackSearchQuery, videoQuery, videoSearchQuery } from '@/entities/track'
import { formatCount } from '@/shared/lib/format'
import { videoIdIn } from '@/shared/api/youtube'
import { Button } from '@/shared/ui/button'
import { Page } from '@/shared/ui/page'
import { Remote, TrackList } from '@/widgets/track-list'

const TYPING_PAUSE_MS = 350
const widthFor = (text: string) => Math.min(130, Math.max(50, 150 - text.length * 5.5))

function Results({ term }: { term: string }) {
  const tracks = useQuery(trackSearchQuery(term))
  const artists = useQuery(artistSearchQuery(term))
  const mixes = useQuery(mixSearchQuery(term))
  return (
    <div className="mt-8 grid grid-cols-[minmax(0,1fr)] gap-24">
      <section><h2 className="mb-8 text-[clamp(2.5rem,6vw,6rem)]">Bài hát</h2><Remote query={tracks}>{(items) => items.length ? <TrackList tracks={items} /> : <p className="text-xl">Không có bài nào khớp với “{term}”. Thử tên nghệ sĩ hoặc một từ ngắn hơn.</p>}</Remote></section>
      {!!artists.data?.length && (
        <section>
          <h2 className="mb-8 text-[clamp(2.5rem,6vw,6rem)]">Nghệ sĩ</h2>
          <ul className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 sm:gap-8 lg:grid-cols-6">
            {artists.data.map((a) => (
              <li key={a.id}><Link to={`/nghe-si/${a.id}`} viewTransition className="group block text-center"><span className="record block p-[9%] transition-[rotate] duration-1000 ease-out group-hover:rotate-180"><Cover picture={a.picture} className="w-full rounded-full transition-[rotate] duration-1000 ease-out group-hover:-rotate-180" /></span><span className="wide mt-4 block truncate pb-1 text-xl">{a.name}</span><span className="block text-sm text-muted-foreground">{formatCount(a.followers)} người theo dõi</span></Link></li>
            ))}
          </ul>
        </section>
      )}
      {!!mixes.data?.length && <section><h2 className="mb-8 text-[clamp(2.5rem,6vw,6rem)]">Tuyển tập</h2><ul className="grid grid-cols-2 gap-x-5 gap-y-12 sm:gap-x-10 lg:grid-cols-4">{mixes.data.map((mix) => <li key={mix.id}><MixLink mix={mix} /></li>)}</ul></section>}
    </div>
  )
}

/** A pasted link, so its video is the only result. */
function Linked({ id }: { id: string }) {
  const video = useQuery(videoQuery(id))
  return <div className="mt-14"><Remote query={video} rows={1}>{(items) => <TrackList tracks={items} />}</Remote></div>
}
/** YouTube allows few searches a day, so it is asked only on request and never while typing. */
function Videos({ term, asked, onAsk }: { term: string; asked: boolean; onAsk: () => void }) {
  const videos = useQuery(videoSearchQuery(asked ? term : ''))
  if (!asked) return <Button size="lg" onClick={onAsk}>Tìm “<span className="max-w-[40vw] truncate">{term}</span>” trên YouTube</Button>
  return <Remote query={videos}>{(items) => (items.length ? <TrackList tracks={items} /> : <p className="text-xl">YouTube không có bài nào khớp với “{term}”.</p>)}</Remote>
}

export default function SearchPage() {
  const [params, setParams] = useSearchParams()
  const term = params.get('q')?.trim() ?? ''
  const onYouTube = params.get('nguon') === 'youtube'
  const linked = videoIdIn(term)
  const [text, setText] = useState(term)
  const [asked, setAsked] = useState('')
  const search = (q: string, youtube: boolean) => setParams({ ...(q && { q }), ...(youtube && { nguon: 'youtube' }) }, { replace: true })
  useEffect(() => {
    const wanted = text.trim()
    if (wanted === term) return
    const timer = setTimeout(() => setParams({ ...(wanted && { q: wanted }), ...(onYouTube && { nguon: 'youtube' }) }, { replace: true }), TYPING_PAUSE_MS)
    return () => clearTimeout(timer)
  }, [text, term, onYouTube, setParams])
  return (
    <Page>
      <h1 className="sr-only">Tìm kiếm</h1>
      <form role="search" onSubmit={(e) => { e.preventDefault(); search(text.trim(), onYouTube); setAsked(text.trim()) }}>
        {/* Short words come out wide, and they narrow as you type to fit the line. */}
        <input type="search" autoFocus autoComplete="off" spellCheck={false} aria-label="Tìm bài hát, nghệ sĩ, tuyển tập" placeholder="Tìm gì đó" value={text} onChange={(e) => setText(e.target.value)} style={{ fontStretch: linked ? '100%' : `${widthFor(text)}%` }}
          className={cn('wide w-full bg-transparent outline-none transition-[font-stretch] duration-300 ease-out placeholder:text-ink/35 focus:border-cream [&::-webkit-search-cancel-button]:hidden', linked ? 'h-20 border-b-4 text-[length:clamp(1.1rem,2.6vw,2.5rem)] tracking-normal!' : 'h-[1.5em] border-b-[0.07em] text-[length:clamp(3.5rem,12.5vw,13rem)]')} />
      </form>
      {linked ? <Linked key={linked} id={linked} /> : term ? (
        <>
          <div role="group" aria-label="Tìm ở đâu" className="mt-6 flex gap-5">
            <button type="button" aria-pressed={!onYouTube} onClick={() => search(term, false)} className="squeeze h-12 text-3xl">Audius</button>
            <button type="button" aria-pressed={onYouTube} onClick={() => { search(term, true); setAsked(term) }} className="squeeze h-12 text-3xl">YouTube</button>
          </div>
          {onYouTube ? <div className="mt-8"><Videos term={term} asked={asked === term} onAsk={() => setAsked(term)} /></div> : <Results key={term} term={term} />}
        </>
      ) : (
        <>
          <p className="mt-8 text-xl font-medium">Nhập tên bài hát hoặc nghệ sĩ, hay dán link YouTube. Hoặc chọn một thể loại.</p>
          <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-1">{GENRES.map((g) => <li key={g}><Link to={`/?the-loai=${encodeURIComponent(g)}`} viewTransition className="squeeze block text-[clamp(2.25rem,5.6vw,5.5rem)] leading-[1.1]">{g}</Link></li>)}</ul>
        </>
      )}
    </Page>
  )
}
