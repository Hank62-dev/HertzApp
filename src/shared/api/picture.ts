import { z } from 'zod'

export type PictureSize = 'small' | 'medium' | 'large'
/** The same picture in three sizes, with other servers that hold a copy. */
export interface Picture { small: string; medium: string; large: string; mirrors: string[] }

export const pictureSchema = z
  .object({ '150x150': z.string().nullish(), '480x480': z.string().nullish(), '1000x1000': z.string().nullish(), mirrors: z.array(z.string()).nullish() })
  .nullish()
  .transform((p): Picture | null => {
    const any = p?.['480x480'] ?? p?.['1000x1000'] ?? p?.['150x150']
    return p && any ? { small: p['150x150'] ?? any, medium: p['480x480'] ?? any, large: p['1000x1000'] ?? any, mirrors: p.mirrors ?? [] } : null
  })

const down = new Set<string>()
/** Remembers a server that did not answer, so other pictures do not wait for it too. */
export const markDown = (url: string) => void down.add(new URL(url).host)

/** Every address to try for a picture, servers known to be down last. Audius servers come and go, so one address is not enough. */
export function sources(picture: Picture, size: PictureSize): string[] {
  const first = picture[size]
  const { pathname } = new URL(first)
  const all = [...new Set([first, ...picture.mirrors.map((host) => new URL(pathname, host).href)])]
  return all.sort((a, b) => Number(down.has(new URL(a).host)) - Number(down.has(new URL(b).host)))
}
