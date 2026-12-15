/// <reference types="node" />
// Searches YouTube for the browser, so the API key stays on the server.
// YouTube allows 100 searches a day for the whole app. Equal searches are answered from the CDN for a day.
const API = 'https://www.googleapis.com/youtube/v3'
const MOST_RESULTS = '20'
const MUSIC_CATEGORY = '10'
const LONGEST_TERM = 100
const DAY_S = 86_400

interface Thumbnail { url: string }
interface Video {
  id: string
  snippet: { title: string; channelTitle: string; channelId: string; thumbnails: Partial<Record<'medium' | 'high' | 'maxres', Thumbnail>> }
  contentDetails: { duration: string }
}

function secondsOf(iso: string): number {
  const [, days = 0, hours = 0, minutes = 0, seconds = 0] = (/^P(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?)?$/.exec(iso) ?? []).map(Number).map((n) => n || 0)
  return days * DAY_S + hours * 3600 + minutes * 60 + seconds
}

async function youtube<T>(path: string, params: Record<string, string>, key: string): Promise<T[]> {
  const response = await fetch(`${API}/${path}?${new URLSearchParams(params)}`, { headers: { 'X-Goog-Api-Key': key } })
  if (!response.ok) throw response
  return ((await response.json()) as { items?: T[] }).items ?? []
}

export async function GET(request: Request): Promise<Response> {
  const key = process.env.YOUTUBE_API_KEY
  if (!key) return Response.json({ error: 'not_configured' }, { status: 501 })
  const site = request.headers.get('sec-fetch-site')
  if (site && site !== 'same-origin') return Response.json({ error: 'forbidden' }, { status: 403 })
  const term = new URL(request.url, 'http://localhost').searchParams.get('q')?.trim() ?? ''
  if (!term || term.length > LONGEST_TERM) return Response.json({ error: 'bad_term' }, { status: 400 })
  try {
    const found = await youtube<{ id: { videoId: string } }>('search', { part: 'id', type: 'video', videoEmbeddable: 'true', videoCategoryId: MUSIC_CATEGORY, regionCode: 'VN', maxResults: MOST_RESULTS, q: term }, key)
    // The search leaves out how long each video is.
    const videos = found.length ? await youtube<Video>('videos', { part: 'snippet,contentDetails', id: found.map((f) => f.id.videoId).join(',') }, key) : []
    const results = videos
      .map(({ id, snippet: s, contentDetails }) => ({ id, title: s.title, channel: s.channelTitle, channelId: s.channelId, seconds: secondsOf(contentDetails.duration), thumbnail: s.thumbnails.medium?.url ?? null, large: s.thumbnails.maxres?.url ?? null }))
      .filter((v) => v.seconds > 0) // live streams have no length
    return Response.json(results, { headers: { 'Cache-Control': `public, max-age=0, s-maxage=${DAY_S}` } })
  } catch (error) {
    const status = error instanceof Response ? error.status : 0
    console.error('YouTube search failed', status || error)
    return Response.json({ error: 'upstream' }, { status: status === 403 || status === 429 ? 429 : 502 })
  }
}
