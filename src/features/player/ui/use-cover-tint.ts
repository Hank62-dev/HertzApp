import { useEffect, useState } from 'react'
import type { Picture } from '@/shared/api/picture'
import { markDown, sources } from '@/shared/api/picture'
import { dominantHue } from '@/shared/lib/color'

const DEFAULT_HUE = 35
const SAMPLE = 32
const PATIENCE_MS = 5_000

async function hueOf(picture: Picture): Promise<number | null> {
  for (const url of sources(picture, 'small')) {
    try {
      const bitmap = await createImageBitmap(await (await fetch(url, { signal: AbortSignal.timeout(PATIENCE_MS) })).blob(), { resizeWidth: SAMPLE, resizeHeight: SAMPLE })
      const context = new OffscreenCanvas(SAMPLE, SAMPLE).getContext('2d')!
      context.drawImage(bitmap, 0, 0)
      return dominantHue(context.getImageData(0, 0, SAMPLE, SAMPLE).data)
    } catch { markDown(url) }
  }
  return null
}

/** The hue of the artwork, also written to --tint-hue so the page follows it. */
export function useCoverTint(picture: Picture | null): number {
  const [hue, setHue] = useState(DEFAULT_HUE)
  useEffect(() => {
    let current = true
    void (picture ? hueOf(picture) : Promise.resolve(null)).then((found) => {
      if (!current) return
      setHue(found ?? DEFAULT_HUE)
      document.documentElement.style.setProperty('--tint-hue', String(found ?? DEFAULT_HUE))
    })
    return () => { current = false }
  }, [picture])
  return hue
}
