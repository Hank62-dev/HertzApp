import type { z } from 'zod'

const BASE = 'https://api.audius.co/v1'
const APP_NAME = 'Hertz'

export class AudiusError extends Error {
  constructor(readonly status: number) {
    super(`Audius answered ${status}`)
  }
}

function endpoint(path: string, params: Record<string, string | string[]> = {}): string {
  const url = new URL(BASE + path)
  for (const [name, value] of Object.entries(params)) for (const item of [value].flat()) url.searchParams.append(name, item)
  url.searchParams.set('app_name', APP_NAME)
  return url.href
}

/** Reads one endpoint and checks the shape of what comes back. */
export async function audius<T>(path: string, schema: z.ZodType<T>, params?: Record<string, string | string[]>, signal?: AbortSignal): Promise<T> {
  const response = await fetch(endpoint(path, params), { signal })
  if (!response.ok) throw new AudiusError(response.status)
  return schema.parse(((await response.json()) as { data: unknown }).data)
}

export const streamUrl = (trackId: string) => endpoint(`/tracks/${encodeURIComponent(trackId)}/stream`)
