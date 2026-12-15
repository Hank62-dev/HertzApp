import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { GET } from '../api/youtube'
import { videosSchema } from '@/entities/track/model/video'

const ask = (q: string, headers = {}) => GET(new Request(`http://localhost/api/youtube?${new URLSearchParams({ q })}`, { headers }))
const video = (id: string, duration: string) => ({ id, snippet: { title: ' Song ', channelTitle: 'Singer', channelId: 'c', thumbnails: { medium: { url: 'https://i.ytimg.com/m.jpg' } } }, contentDetails: { duration } })
const google = vi.fn<typeof fetch>()
beforeEach(() => { vi.stubEnv('YOUTUBE_API_KEY', 'secret'); vi.stubGlobal('fetch', google) })
afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); google.mockReset() })

it('returns playable videos in the shape the app reads, without live streams or the key', async () => {
  google.mockResolvedValueOnce(Response.json({ items: [{ id: { videoId: 'a' } }, { id: { videoId: 'b' } }] }))
  google.mockResolvedValueOnce(Response.json({ items: [video('a', 'PT1H4M9S'), video('b', 'P0D')] }))
  const body = await (await ask('song')).text()
  expect(videosSchema.parse(JSON.parse(body))).toMatchObject([{ id: 'yt:a', title: 'Song', duration: 3849, artist: { name: 'Singer' } }])
  expect(body + google.mock.calls.map(([url]) => url)).not.toContain('secret')
})
it('says when there is no key, no term, another site or no searches left', async () => {
  expect((await ask('')).status).toBe(400)
  expect((await ask('song', { 'sec-fetch-site': 'cross-site' })).status).toBe(403)
  vi.spyOn(console, 'error').mockImplementation(() => {})
  google.mockResolvedValueOnce(new Response('', { status: 403 }))
  expect((await ask('song')).status).toBe(429)
  vi.stubEnv('YOUTUBE_API_KEY', '')
  expect((await ask('song')).status).toBe(501)
})
