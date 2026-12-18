import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { artistSearchQuery, MixLink, mixSearchQuery } from '@/entities/collection'
import { ArtistLink, Cover, GENRES, trackSearchQuery, videoQuery, videoSearchQuery, type Track } from '@/entities/track'
import { currentTrack, usePlayer } from '@/features/player'
import { videoIdIn, YouTubeError } from '@/shared/api/youtube'
import { formatCount } from '@/shared/lib/format'
import { Button } from '@/shared/ui/button'
import { IconPause, IconPlay } from '@/shared/ui/icons'
import { Page } from '@/shared/ui/page'
import { Remote, TrackList } from '@/widgets/track-list'

const heading = 'mb-5 text-[clamp(1.75rem,4cqw,3.25rem)]'
const BESIDE_THE_BEST = 4

/** The closest match, large, with the next few beside it. */
function Songs({ tracks }: { tracks: Track[] }) {
  const [all, setAll] = useState(false)
  const playing = usePlayer((s) => s.playing)
  const currentId = usePlayer((s) => currentTrack(s)?.id)
  const { play, toggle } = usePlayer.getState()
  const best = tracks[0]!
  const sounding = playing && currentId === best.id
  return (
    <>
      <div className="grid gap-x-6 gap-y-10 @4xl:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <section>
          <h2 className={heading}>Đúng nhất</h2>
          <div className="on-dark group relative isolate flex h-[calc(100%-4.5rem)] min-h-72 flex-col justify-end overflow-hidden bg-ink p-5">
            <Cover picture={best.cover} size="large" className="absolute inset-0 -z-10 aspect-auto size-full opacity-55 transition-[scale,opacity] duration-700 ease-out group-hover:scale-110 group-hover:opacity-75" />
            <span aria-hidden className="absolute inset-0 -z-10 bg-linear-to-t from-ink via-ink/55 to-transparent" />
            <p className="wide mb-1 line-clamp-3 text-[clamp(1.5rem,3cqw,2.5rem)] leading-[1.2]!">{best.title}</p>
            <ArtistLink track={best} className="w-fit max-w-full truncate pr-16 underline-offset-4 hover:underline" />
            <Button size="icon" className="absolute right-4 bottom-4 size-14 rounded-full" aria-label={`${sounding ? 'Tạm dừng' : 'Phát'} ${best.title}`} onClick={() => (currentId === best.id ? toggle() : play(tracks, 0))}>{sounding ? <IconPause className="size-6" /> : <IconPlay className="size-6 translate-x-0.5" />}</Button>
          </div>
        </section>
        {tracks.length > 1 && <section className="min-w-0"><h2 className={heading}>Bài hát</h2><TrackList tracks={tracks.slice(1, 1 + BESIDE_THE_BEST)} /></section>}
      </div>
      {tracks.length > 1 + BESIDE_THE_BEST && (all ? <div className="mt-6"><TrackList tracks={tracks.slice(1 + BESIDE_THE_BEST)} /></div> : <Button variant="outline" className="mt-5" onClick={() => setAll(true)}>Xem thêm {tracks.length - 1 - BESIDE_THE_BEST} bài</Button>)}
    </>
  )
}

function Results({ term }: { term: string }) {
  const videos = useQuery(videoSearchQuery(term))
  const tracks = useQuery(trackSearchQuery(term))
  const artists = useQuery(artistSearchQuery(term))
  const mixes = useQuery(mixSearchQuery(term))
  // Without YouTube, the best match from Audius takes the first place.
  const onlyAudius = videos.isError || videos.data?.length === 0
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-16">
      <div>
        {onlyAudius ? (
          <>
            {videos.error instanceof YouTubeError && <p className="mb-6 w-fit bg-ink px-4 py-2 text-cream">{videos.error.status === 501 ? 'Chưa bật tìm trên YouTube, nên đây chỉ là kết quả từ Audius.' : videos.error.status === 429 ? 'Hôm nay đã hết lượt tìm trên YouTube, nên đây chỉ là kết quả từ Audius.' : 'YouTube không trả lời, nên đây chỉ là kết quả từ Audius.'}</p>}
            <Remote query={tracks}>{(items) => (items.length ? <Songs tracks={items} /> : <p className="text-xl">Không có bài nào khớp với “{term}”. Thử tên nghệ sĩ hoặc một từ ngắn hơn.</p>)}</Remote>
          </>
        ) : <Remote query={videos}>{(items) => <Songs tracks={items} />}</Remote>}
      </div>
      {!onlyAudius && !!tracks.data?.length && <section><h2 className={heading}>Từ nghệ sĩ độc lập trên Audius</h2><TrackList tracks={tracks.data.slice(0, 6)} /></section>}
      {!!artists.data?.length && (
        <section>
          <h2 className={heading}>Nghệ sĩ</h2>
          <ul className="grid grid-cols-2 gap-x-4 gap-y-8 @2xl:grid-cols-3 @4xl:grid-cols-6">
            {artists.data.map((a) => (
              <li key={a.id}><Link to={`/nghe-si/${a.id}`} viewTransition className="group block text-center"><span className="record block p-[9%] transition-[rotate] duration-1000 ease-out group-hover:rotate-180"><Cover picture={a.picture} className="w-full rounded-full transition-[rotate] duration-1000 ease-out group-hover:-rotate-180" /></span><span className="wide mt-4 block truncate pb-1 text-lg">{a.name}</span><span className="block text-sm text-muted-foreground">{formatCount(a.followers)} người theo dõi</span></Link></li>
            ))}
          </ul>
        </section>
      )}
      {!!mixes.data?.length && <section><h2 className={heading}>Tuyển tập</h2><ul className="grid grid-cols-2 gap-x-5 gap-y-10 @2xl:gap-x-8 @4xl:grid-cols-4">{mixes.data.map((mix) => <li key={mix.id}><MixLink mix={mix} /></li>)}</ul></section>}
    </div>
  )
}

/** A pasted link, so its video is the only result. */
function Linked({ id }: { id: string }) {
  const video = useQuery(videoQuery(id))
  return <Remote query={video} rows={1}>{(items) => <TrackList tracks={items} />}</Remote>
}

export default function SearchPage() {
  const [params] = useSearchParams()
  const term = params.get('q')?.trim() ?? ''
  const linked = videoIdIn(term)
  return (
    <Page>
      <h1 className="sr-only">Tìm kiếm</h1>
      {linked ? <Linked key={linked} id={linked} /> : term ? <Results key={term} term={term} /> : (
        <>
          <h2 className={heading}>Duyệt theo thể loại</h2>
          <ul className="grid grid-cols-2 gap-2 @3xl:grid-cols-3">
            {GENRES.map((g, i) => (
              <li key={g}><Link to={`/?the-loai=${encodeURIComponent(g)}`} viewTransition className="genre group relative flex h-32 items-end overflow-hidden p-4 @3xl:h-40" style={{ '--tilt': `${(i * 47) % 180}deg`, '--shift': (i * 137) % 360 } as React.CSSProperties}>
                <span className="wide relative text-2xl transition-[font-stretch] duration-500 ease-out [font-stretch:80%] group-hover:[font-stretch:125%] @3xl:text-3xl">{g}</span>
              </Link></li>
            ))}
          </ul>
        </>
      )}
    </Page>
  )
}
