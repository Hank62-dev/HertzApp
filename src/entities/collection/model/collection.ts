import { z } from 'zod'
import { pictureSchema, type Picture } from '@/shared/api/picture'

/** A public playlist on Audius. */
export interface Mix { id: string; title: string; by: string; cover: Picture | null; trackCount: number }
export interface Artist { id: string; name: string; bio: string | null; picture: Picture | null; followers: number }

const apiMix = z.object({ id: z.string(), playlist_name: z.string(), artwork: pictureSchema, track_count: z.number().nullish(), user: z.object({ name: z.string() }) })
  .transform((p): Mix => ({ id: p.id, title: p.playlist_name.trim(), by: p.user.name.trim(), cover: p.artwork, trackCount: p.track_count ?? 0 }))
const apiArtist = z.object({ id: z.string(), name: z.string(), bio: z.string().nullish(), profile_picture: pictureSchema, follower_count: z.number().nullish() })
  .transform((u): Artist => ({ id: u.id, name: u.name.trim(), bio: u.bio?.trim().replace(/\s*\n\s*/g, '\n') || null, picture: u.profile_picture, followers: u.follower_count ?? 0 }))

const lenient = <T>(schema: z.ZodType<T>) => z.array(z.unknown()).transform((items) => items.flatMap((item): T[] => { const r = schema.safeParse(item); return r.success ? [r.data] : [] }))
export const mixesSchema = lenient(apiMix)
export const artistsSchema = lenient(apiArtist)
export const artistSchema = apiArtist
