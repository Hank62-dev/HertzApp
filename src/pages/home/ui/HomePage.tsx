import { useQuery } from '@tanstack/react-query'
import { cn } from 'cn'
import { useSearchParams } from 'react-router-dom'
import { MixLink, trendingMixesQuery } from '@/entities/collection'
import { GENRES, trendingQuery, undergroundQuery } from '@/entities/track'
import { Remote, TrackList } from '@/widgets/track-list'
import { Crate } from './Crate'
import { Hero } from './Hero'

const CHART = 20
const heading = 'text-[clamp(2.5rem,7cqw,7rem)]'

export default function HomePage() {
  const [params, setParams] = useSearchParams()
  const genre = GENRES.find((g) => g === params.get('the-loai')) ?? null
  const trending = useQuery(trendingQuery(genre))
  const mixes = useQuery(trendingMixesQuery)
  const underground = useQuery(undergroundQuery)
  return (
    <>
      <Hero />
      <section className="bleed pt-16">
        <h2 className={heading}>Nghe nhiều tuần này</h2>
        <div role="group" aria-label="Thể loại" className="-mx-4 mt-8 flex gap-x-4 overflow-x-auto px-4 py-1 [scrollbar-width:none] @2xl:mx-0 @2xl:flex-wrap @2xl:px-0">
          {[null, ...GENRES].map((g) => <button key={g} type="button" aria-pressed={g === genre} onClick={() => setParams(g ? { 'the-loai': g } : {}, { replace: true, preventScrollReset: true })} className="squeeze h-12 shrink-0 text-3xl @2xl:text-4xl">{g ?? 'Tất cả'}</button>)}
        </div>
        <div className={cn('mt-4 transition-opacity', trending.isPlaceholderData && 'opacity-50')}>
          <Remote query={trending} rows={10}>{(tracks) => tracks.length ? <><Crate key={genre} tracks={tracks.slice(0, CHART)} /><div className="mt-20"><TrackList tracks={tracks.slice(0, CHART)} ranked /></div></> : <p className="text-xl">Tuần này chưa có bài nào trong thể loại này.</p>}</Remote>
        </div>
      </section>
      <section className="on-dark bleed mt-20 bg-ink py-16">
        <h2 className={`${heading} text-ground`}>Tuyển tập</h2>
        <div className="mt-12"><Remote query={mixes} rows={4}>{(items) => <ul className="grid grid-cols-2 gap-x-5 gap-y-12 @2xl:gap-x-10 @3xl:grid-cols-4">{items.slice(0, 8).map((mix) => <li key={mix.id}><MixLink mix={mix} /></li>)}</ul>}</Remote></div>
      </section>
      <section className="bleed -mb-24 bg-pop pt-16 pb-24">
        <h2 className={heading}>Nghệ sĩ ít người biết</h2>
        <p className="mt-6 mb-12 text-xl font-medium">Những bài đang lên của nghệ sĩ còn ít người theo dõi.</p>
        <Remote query={underground}>{(tracks) => <TrackList tracks={tracks} />}</Remote>
      </section>
    </>
  )
}
