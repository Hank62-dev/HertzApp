import { z } from 'zod'
import type { Track } from './track'

const PREFIX = 'yt:'
/** The YouTube id of a track that is a video. Null for a track from Audius. */
export const videoOf = (track: Track | null | undefined): string | null => (track?.id.startsWith(PREFIX) ? track.id.slice(PREFIX.length) : null)

interface Video { id: string; title: string; channel: string; channelId?: string; seconds?: number; thumbnail?: string | null; large?: string | null }
export function trackOfVideo({ id, title, channel, channelId = '', seconds = 0, thumbnail, large }: Video): Track {
  const small = thumbnail ?? `https://i.ytimg.com/vi/${id}/mqdefault.jpg`
  return { id: PREFIX + id, title: title.trim(), artist: { id: channelId, name: channel.trim() }, cover: { small, medium: small, large: large ?? small, mirrors: [] }, duration: seconds, genre: null, plays: 0 }
}
export const videosSchema = z
  .array(z.object({ id: z.string(), title: z.string(), channel: z.string(), channelId: z.string(), seconds: z.number(), thumbnail: z.string().nullable(), large: z.string().nullable() }))
  .transform((videos) => videos.map(trackOfVideo))
export const aboutSchema = z.object({ title: z.string(), author_name: z.string() })
