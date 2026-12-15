import { useQuery } from '@tanstack/react-query'
import { cn } from 'cn'
import { useSearchParams } from 'react-router-dom'
import { MixLink, trendingMixesQuery } from '@/entities/collection'
import { GENRES, trendingQuery, undergroundQuery } from '@/entities/track'
import { Page } from '@/shared/ui/page'
import { Remote, TrackList } from '@/widgets/track-list'
import { Hero } from './Hero'

export default function HomePage() {
  const [params, setParams] = useSearchParams()
  const genre = GENRES.find((g) => g === params.get('the-loai')) ?? null
  const trending = useQuery(trendingQuery(genre))
  const mixes = useQuery(trendingMixesQuery)
  const underground = useQuery(undergroundQuery)
  return (
    <>
      <Hero />
      <Page>
        <section>
          <h2 className="text-3xl font-bold">Nghe nhiều tuần này</h2>
          <div role="group" aria-label="Thể loại" className="-mx-4 mt-5 mb-6 flex gap-2 overflow-x-auto px-4 py-1 sm:mx-0 sm:flex-wrap sm:px-0">
            {[null, ...GENRES].map((g) => (
              <button key={g} type="button" aria-pressed={g === genre} onClick={() => setParams(g ? { 'the-loai': g } : {}, { replace: true, preventScrollReset: true })}
                className={cn('h-11 shrink-0 rounded-full px-3.5 font-medium', g === genre ? 'bg-ink text-white' : 'bg-secondary hover:bg-sheet')}>{g ?? 'Tất cả'}</button>
            ))}
          </div>
          <div className={cn('transition-opacity', trending.isPlaceholderData && 'opacity-50')}>
            <Remote query={trending} rows={10}>{(tracks) => tracks.length ? <TrackList tracks={tracks.slice(0, 20)} ranked columns /> : <p>Tuần này chưa có bài nào trong thể loại này.</p>}</Remote>
          </div>
        </section>
        <section className="mt-16">
          <h2 className="mb-6 text-3xl font-bold">Tuyển tập</h2>
          <Remote query={mixes} rows={4}>{(items) => <ul className="grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 lg:grid-cols-4">{items.slice(0, 8).map((mix) => <li key={mix.id}><MixLink mix={mix} /></li>)}</ul>}</Remote>
        </section>
        <section className="mt-16">
          <h2 className="text-3xl font-bold">Nghệ sĩ ít người biết</h2>
          <p className="mt-2 mb-6 text-muted-foreground">Những bài đang lên của nghệ sĩ còn ít người theo dõi.</p>
          <Remote query={underground}>{(tracks) => <TrackList tracks={tracks} columns />}</Remote>
        </section>
      </Page>
    </>
  )
}
