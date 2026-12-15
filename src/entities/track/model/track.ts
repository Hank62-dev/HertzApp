import { z } from 'zod'
import { pictureSchema, type Picture } from '@/shared/api/picture'

export interface Track {
  id: string
  title: string
  artist: { id: string; name: string }
  cover: Picture | null
  /** Seconds. */
  duration: number
  genre: string | null
  plays: number
}

const apiTrack = z.object({
  id: z.string(), title: z.string(), duration: z.number(), genre: z.string().nullish(), play_count: z.number().nullish(), artwork: pictureSchema,
  is_streamable: z.boolean().nullish(), is_stream_gated: z.boolean().nullish(),
  user: z.object({ id: z.string(), name: z.string() }),
})

/** Tracks anyone can play. Entries that are gated, removed or malformed are left out instead of failing the list. */
export const tracksSchema = z.array(z.unknown()).transform((items) => items.flatMap((item): Track[] => {
  const { success, data: t } = apiTrack.safeParse(item)
  if (!success || t.is_streamable === false || t.is_stream_gated) return []
  return [{ id: t.id, title: t.title.trim(), artist: { id: t.user.id, name: t.user.name.trim() }, cover: t.artwork, duration: t.duration, genre: t.genre ?? null, plays: t.play_count ?? 0 }]
}))

/** Audius's own genre names, for the trending filter. */
export const GENRES = ['Electronic', 'Hip-Hop/Rap', 'House', 'Lo-Fi', 'Ambient', 'Pop', 'R&B/Soul', 'Rock', 'Jazz', 'Techno', 'Drum & Bass', 'Classical'] as const
export type Genre = (typeof GENRES)[number]
