import { queryOptions } from '@tanstack/react-query'
import { z } from 'zod'
import type { Track } from '@/entities/track'
import { namesOf, pickLyrics, searchesFor, type Version } from '../model/lyrics'

const PATIENCE_MS = 9_000
const lrclib = z.array(z.object({ trackName: z.string(), artistName: z.string(), duration: z.number().nullish(), plainLyrics: z.string().nullish(), syncedLyrics: z.string().nullish() }))
const ovh = z.object({ lyrics: z.string() })

const read = (url: string, signal: AbortSignal) => fetch(url, { signal: AbortSignal.any([signal, AbortSignal.timeout(PATIENCE_MS)]) })

async function fromLrclib(q: string, signal: AbortSignal): Promise<Version[]> {
  const response = await read(`https://lrclib.net/api/search?${new URLSearchParams({ q })}`, signal)
  if (!response.ok) throw new Error(`LRCLIB answered ${response.status}`)
  return lrclib.parse(await response.json()).map((v) => ({ title: v.trackName, artist: v.artistName, duration: v.duration ?? 0, plain: v.plainLyrics ?? null, timed: v.syncedLyrics ?? null }))
}
/** Words without timing, for songs LRCLIB lacks. It has no search, so a miss is normal and says nothing. */
async function fromOvh(title: string, artist: string, signal: AbortSignal): Promise<Version[]> {
  try {
    const response = await read(`https://api.lyrics.ovh/v1/${encodeURIComponent(artist)}/${encodeURIComponent(title)}`, signal)
    return response.ok ? [{ title, artist, duration: 0, plain: ovh.parse(await response.json()).lyrics, timed: null }] : []
  } catch { return [] }
}

/** Every version that may fit. The right one is chosen later, once the length of the recording is known. */
export const lyricsQuery = (track: Track) => queryOptions({
  queryKey: ['lyrics', track.id],
  queryFn: async ({ signal }) => {
    const names = namesOf(track)
    const found: Version[] = []
    for (const search of searchesFor(names)) {
      found.push(...(await fromLrclib(search, signal)))
      if (pickLyrics(found, names, track.duration)) return found
    }
    return fromOvh(names.parts.at(-1)!, names.parts.length > 1 ? names.parts[0]! : names.artist, signal)
  },
  retry: 1,
  staleTime: Infinity,
})
