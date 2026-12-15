import type { z } from 'zod'

export class YouTubeError extends Error {
  constructor(readonly status: number) {
    super(`YouTube answered ${status}`)
  }
}

export async function youtube<T>(url: string, schema: z.ZodType<T>, signal?: AbortSignal): Promise<T> {
  const response = await fetch(url, { signal })
  if (!response.ok) throw new YouTubeError(response.status)
  return schema.parse(await response.json())
}
export const searchUrl = (term: string) => `/api/youtube?${new URLSearchParams({ q: term.toLowerCase() })}`
export const watchUrl = (id: string) => `https://www.youtube.com/watch?v=${id}`
/** The name and channel of one video. Needs no key. */
export const aboutUrl = (id: string) => `https://www.youtube.com/oembed?${new URLSearchParams({ format: 'json', url: watchUrl(id) })}`

const ID = /^[\w-]{11}$/
/** The id in a YouTube link, or null when the text is not one. */
export function videoIdIn(text: string): string | null {
  const link = /^(?:https?:\/\/)?((?:www\.|m\.|music\.)?youtube\.com|youtu\.be)\/(\S+)$/i.exec(text.trim())
  if (!link) return null
  const url = new URL(`https://${link[1]}/${link[2]}`)
  const id = link[1]!.toLowerCase() === 'youtu.be' ? url.pathname.slice(1) : (url.searchParams.get('v') ?? /^\/(?:shorts|embed|live)\/([^/]+)/.exec(url.pathname)?.[1])
  return id && ID.test(id) ? id : null
}

export interface YouTubePlayer {
  loadVideoById: (video: { videoId: string; startSeconds?: number }) => void
  playVideo: () => void
  pauseVideo: () => void
  stopVideo: () => void
  seekTo: (seconds: number, allowSeekAhead: boolean) => void
  setVolume: (percent: number) => void
  mute: () => void
  unMute: () => void
  getCurrentTime: () => number
  getDuration: () => number
  destroy: () => void
}
export const PLAYER_STATE = { ended: 0, playing: 1, paused: 2, buffering: 3 } as const
interface Options {
  width: string; height: string; videoId: string; playerVars: Record<string, string | number>
  events: { onReady: () => void; onStateChange: (event: { data: number }) => void; onError: () => void; onAutoplayBlocked: () => void }
}
interface Api { Player: new (element: HTMLElement, options: Options) => YouTubePlayer }
declare global {
  interface Window { YT?: Api; onYouTubeIframeAPIReady?: () => void }
}

let loading: Promise<Api> | undefined
/** Fetches YouTube's player the first time a video plays, so listening to Audius never contacts YouTube. */
export function loadPlayerApi(): Promise<Api> {
  loading ??= new Promise<Api>((resolve, reject) => {
    window.onYouTubeIframeAPIReady = () => resolve(window.YT!)
    const script = document.createElement('script')
    script.src = 'https://www.youtube.com/iframe_api'
    script.onerror = () => { loading = undefined; script.remove(); reject(new YouTubeError(0)) }
    document.head.append(script)
  })
  return loading
}
